-- team_worker can run these and nothing else. It cannot read any table.
create function team_private.hit(p_key text, p_limit integer, p_seconds integer) returns boolean   -- false means refuse
language sql security definer set search_path = '' as $$
  insert into team_private.rate_limit as r (key, window_start, hits)
  values (p_key, to_timestamp(floor(extract(epoch from now()) / p_seconds) * p_seconds), 1)
  on conflict (key, window_start) do update set hits = r.hits + 1 returning hits <= p_limit
$$;
create function team_private.invite_email(p_token_hash bytea) returns text
language sql stable security definer set search_path = '' as $$
  select x.personal_email from team.invite i join team.person_private x on x.person_id = i.person_id
  where i.token_hash = p_token_hash and i.accepted_at is null and i.cancelled_at is null and i.expires_at > now()
$$;
-- What the Accept screen shows before anyone signs in. Only for someone holding a working link.
create function team_private.invite_card(p_token_hash bytea) returns table (first_name text, address text, invited_by text, role text, language text)
language sql stable security definer set search_path = '' as $$
  select split_part(btrim(p.full_name), ' ', 1), b.address, split_part(btrim(o.full_name), ' ', 1), p.role, p.language
  from team.invite i join team.person p on p.id = i.person_id join team.person o on o.id = i.invited_by left join team.mailbox b on b.holder_id = p.id
  where i.token_hash = p_token_hash and i.accepted_at is null and i.cancelled_at is null and i.expires_at > now()
$$;
-- Records that a code is about to be emailed, never the code. No row back means send nothing; the screen says the same either way.
create function team_private.start_code(p_email text, p_request uuid) returns table (notice_id uuid, language text)
language sql security definer set search_path = '' as $$
  with who as (
    select p.id, p.language from team.person p join team.person_private x on x.person_id = p.id
    where x.personal_email = lower(btrim(p_email)) and (p.status = 'active'
      or (p.status = 'invited' and exists (select 1 from team.invite i where i.person_id = p.id and i.cancelled_at is null and i.expires_at > now())))),
  n as (
    insert into team.notice (person_id, kind, class, dedupe_key, state, attempts, first_try_at)
    select id, 'sign_in_code', 'S', 'code:' || p_request, 'sending', 1, now() from who
    on conflict (dedupe_key) do nothing returning id, person_id)
  select n.id, who.language from n join who on who.id = n.person_id
$$;
-- Call only after Supabase accepted the code. Needs a code emailed in the last 10 minutes, and uses it up.
create function team_private.start_session(p_user uuid, p_session uuid, p_device bytea) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid; v_code uuid;
begin
  if not exists (select 1 from auth.sessions where id = p_session and user_id = p_user) then perform team_private.refuse('no access'); end if;
  -- The login has to belong to the address the code went to, so a login whose email was changed elsewhere stops working here.
  select p.id into v from team.person p join team.person_private x on x.person_id = p.id join auth.users u on u.id = p.user_id
    where p.user_id = p_user and p.status = 'active' and lower(u.email) = x.personal_email;
  if v is null then
    -- Their login was deleted or got another email, for example in a game. The emailed code proves the same address again, so they keep their own work.
    -- Not for owners, who also had an authenticator: another owner makes them staff first.
    select p.id into v from team.person p join team.person_private x on x.person_id = p.id join auth.users u on lower(u.email) = x.personal_email
      where u.id = p_user and u.email_confirmed_at is not null and not coalesce(u.is_anonymous, false)
        and p.status = 'active' and p.role <> 'owner'
        and not exists (select 1 from auth.users o where o.id = p.user_id and lower(o.email) = x.personal_email) for update of p;
    update team.person set user_id = p_user where id = v;
  end if;
  if v is null then perform team_private.refuse('no access'); end if;
  select id into v_code from team.notice where person_id = v and kind = 'sign_in_code' and used_at is null and state <> 'failed'
    and created_at > now() - interval '10 minutes' order by created_at desc limit 1 for update;
  if v_code is null then perform team_private.refuse('ask for a new code'); end if;
  update team.notice set used_at = now() where person_id = v and kind = 'sign_in_code' and used_at is null;
  if exists (select 1 from team.session where person_id = v) and not exists (select 1 from team.session where person_id = v and device_hash = p_device) then
    perform team_private.add_notice(v, 'new_device', 'S', 'device:' || p_session, now(), null);
  end if;
  insert into team.session (id, person_id, device_hash) values (p_session, v, p_device);
end $$;
create function team_private.accept_invite(p_token_hash bytea, p_user uuid, p_session uuid, p_device bytea) returns uuid
language plpgsql security definer set search_path = '' as $$
declare i team.invite;
begin
  perform pg_advisory_xact_lock(hashtext('team.people'));
  select * into i from team.invite where token_hash = p_token_hash for update;
  if not found or i.accepted_at is not null or i.cancelled_at is not null or i.expires_at < now() then
    raise exception 'this invite is no longer valid' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users u join team.person_private x on x.person_id = i.person_id
                 where u.id = p_user and lower(u.email) = x.personal_email and u.email_confirmed_at is not null and not coalesce(u.is_anonymous, false)) then
    perform team_private.refuse('this login does not match the invite');
  end if;
  delete from auth.sessions where user_id = p_user and id <> p_session;   -- anyone who was already in this login is out
  update team.person set user_id = p_user, status = 'active', joined_at = now() where id = i.person_id;
  update team.mailbox set status = 'active' where holder_id = i.person_id;
  update team.invite set accepted_at = now() where id = i.id;
  perform team_private.start_session(p_user, p_session, p_device);
  return i.person_id;
end $$;
create function team_private.finish_upload(p_id uuid, p_ok boolean, p_sha256 text) returns void   -- after checking the stored object
language sql security definer set search_path = '' as $$
  update team.file set status = case when p_ok then 'ready' else 'rejected' end, sha256 = p_sha256 where id = p_id and status = 'pending';
  update team_mail.attachment set status = case when p_ok then 'ready' else 'rejected' end, sha256 = p_sha256 where id = p_id and status = 'pending';
$$;

create function team_private.add_event(p_key text, p_kind text, p_provider_id text, p_payload jsonb) returns boolean   -- webhook and gap check
language sql security definer set search_path = '' as $$
  with n as (insert into team_mail.event (key, kind, provider_id, payload) values (p_key, p_kind, p_provider_id, p_payload) on conflict (key) do nothing returning 1)
  select exists (select 1 from n)
$$;
create function team_private.next_event() returns table (id uuid, kind text, provider_id text, payload jsonb, attempts integer)
language sql security definer set search_path = '' as $$   -- a crashed worker's event comes back after 5 minutes
  update team_mail.event e set state = 'working', attempts = e.attempts + 1, next_try_at = now() + interval '5 minutes'
  where e.id = (select x.id from team_mail.event x where x.state <> 'done' and x.next_try_at <= now()
    order by (x.kind = 'email.received') desc, x.next_try_at limit 1 for update skip locked)
  returning e.id, e.kind, e.provider_id, e.payload, e.attempts
$$;
create function team_private.fail_event(p_event uuid, p_error text) returns void   -- 1, 5, 30, 120 minutes, then every 6 hours. Never gives up.
language sql security definer set search_path = '' as $$
  update team_mail.event set last_error = left(p_error, 500),
    -- Resend also reports on lead and waitlist emails, which are not ours. A report nobody here sent is closed after a day; received mail never is.
    state = case when kind <> 'email.received' and created_at < now() - interval '24 hours' then 'done' else 'waiting' end,
    done_at = case when kind <> 'email.received' and created_at < now() - interval '24 hours' then now() end,
    next_try_at = now() + make_interval(mins => (array[1, 5, 30, 120])[least(greatest(attempts, 1), 4)] * case when attempts > 4 then 3 else 1 end)
  where id = p_event and state = 'working'
$$;
-- Original, message, files and every delivery land together, or none do.
create function team_private.save_received(p_event uuid, p_key text, p_sha256 text, p_bytes bigint, p jsonb, p_files jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_event team_mail.event; v_original uuid; v uuid; v_box uuid; v_thread uuid; a text; v_refs text[]; v_any boolean := false; v_spam boolean; v_to text[]; v_known boolean;
begin
  perform pg_advisory_xact_lock_shared(hashtext('team.people'));   -- an inbox made at this moment is either seen here, or takes this mail in
  select * into v_event from team_mail.event where id = p_event for update;
  if not found then raise exception 'no such event' using errcode = 'P0002'; end if;
  if v_event.state = 'done' then return null; end if;
  insert into team_mail.original (event_id, storage_key, sha256, bytes) values (p_event, p_key, p_sha256, p_bytes) returning id into v_original;
  v_refs := array(select jsonb_array_elements_text(coalesce(p -> 'references', '[]')));
  insert into team_mail.message (direction, original_id, rfc_message_id, in_reply_to, reference_ids, from_address, from_name, to_addresses, cc_addresses, subject, body_text, sender_check, html_key, reply_to)
  values ('in', v_original, p ->> 'message_id', p ->> 'in_reply_to', v_refs, lower(coalesce(p ->> 'from', 'unknown')), p ->> 'from_name',
    array(select jsonb_array_elements_text(coalesce(p -> 'to', '[]'))), array(select jsonb_array_elements_text(coalesce(p -> 'cc', '[]'))),
    coalesce(p ->> 'subject', ''), coalesce(p ->> 'text', ''), coalesce(p -> 'checks', '{}'), p ->> 'html_key', array(select jsonb_array_elements_text(coalesce(p -> 'reply_to', '[]')))) returning id into v;
  insert into team_mail.attachment (id, message_id, name, mime, bytes, sha256, inline, status)
    select x.id, v, x.name, x.mime, x.bytes, x.sha256, coalesce(x.inline, false), 'ready' from jsonb_to_recordset(p_files) x(id uuid, name text, mime text, bytes bigint, sha256 text, inline boolean);
  -- maya+news@ is Maya.
  v_to := array(select distinct regexp_replace(lower(btrim(x)), '\+[^@]*@', '@') from jsonb_array_elements_text(coalesce(p -> 'recipients', '[]')) x where lower(btrim(x)) like '%@awesoontechnologies.com');
  -- When someone here got it, a wrong address beside theirs does not also show it to the owners.
  v_known := exists (select 1 from team.mailbox b join team.mailbox_access x on x.mailbox_id = b.id where b.address = any (v_to) and b.status <> 'archived');
  foreach a in array v_to loop
    v_any := true; v_thread := null;
    -- An inbox with no reader, such as one from a cancelled invite, counts as nobody's.
    select b.id into v_box from team.mailbox b where b.address = a and b.status <> 'archived'
      and exists (select 1 from team.mailbox_access x where x.mailbox_id = b.id);
    continue when v_box is null and v_known;
    if v_box is not null then
      select d.thread_id into v_thread from team_mail.delivery d join team_mail.message m on m.id = d.message_id
        where d.mailbox_id = v_box and m.rfc_message_id = any (v_refs || (p ->> 'in_reply_to')) order by m.created_at desc limit 1;
      if v_thread is null then insert into team_mail.thread (mailbox_id, subject) values (v_box, coalesce(p ->> 'subject', '')) returning id into v_thread;
      else update team_mail.thread set last_message_at = now() where id = v_thread; end if;
    end if;
    v_spam := coalesce(p -> 'checks' ->> 'dmarc', '') = 'fail'
      or exists (select 1 from team_mail.blocked_sender s where s.mailbox_id = v_box and s.address = lower(p ->> 'from'));
    insert into team_mail.delivery (message_id, address, mailbox_id, thread_id, folder) values (v, a, v_box, v_thread, case when v_spam then 'spam' else 'inbox' end);
  end loop;
  if not v_any then insert into team_mail.delivery (message_id, address) values (v, 'not named'); end if;   -- a hidden copy, for example
  update team_mail.event set state = 'done', done_at = now() where id = p_event;
  return v;
end $$;

-- Resend also hands us mail for other domains on the same account. That is not ours to keep or to show.
create function team_private.skip_event(p_event uuid) returns void language sql security definer set search_path = '' as $$
  update team_mail.event set state = 'done', done_at = now(), last_error = 'for another domain' where id = p_event and state = 'working'
$$;
-- Tells the owners when mail is not coming in, at most once a day. Runs only while mail runs.
create function team_private.check_mail(p_compared boolean) returns void language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if p_compared then update team.setting set gap_checked_at = now(); return; end if;
  update team.setting set gap_checked_at = now() where gap_checked_at is null;
  if exists (select 1 from team.setting where gap_checked_at < now() - interval '1 hour')
     or exists (select 1 from team_mail.event where kind = 'email.received' and state <> 'done' and created_at < now() - interval '24 hours') then
    for r in select id from team.person where role = 'owner' and status = 'active' loop
      perform team_private.add_notice(r.id, 'mail_stuck', 'S', 'stuck:' || r.id || ':' || team_private.today()::date, now(), null);
    end loop;
  end if;
end $$;

-- Re-checks the switch, the inbox and the sender at the last moment.
create function team_private.next_send() returns table (message_id uuid, request_id uuid, attempts integer)
language plpgsql security definer set search_path = '' as $$
declare o team_mail.outbox;
begin
  if (select mail_paused from team.setting) then return; end if;
  loop
    select * into o from team_mail.outbox x where x.state in ('queued', 'sending') and x.next_try_at <= now() order by x.next_try_at limit 1 for update skip locked;
    if not found then return; end if;
    if o.first_try_at < now() - interval '23 hours' then   -- Resend forgets the key at 24 hours, so never retry past it
      update team_mail.outbox x set state = 'unknown' where x.message_id = o.message_id; continue;
    end if;
    if o.first_try_at is null and not exists (select 1 from team.person p join team.mailbox_access a on a.person_id = p.id and a.mailbox_id = o.mailbox_id and a.can_send
        join team.mailbox b on b.id = a.mailbox_id where p.id = o.sent_by and p.status = 'active' and b.status = 'active') then
      update team_mail.outbox x set state = 'cancelled' where x.message_id = o.message_id; continue;
    end if;
    update team_mail.outbox x set state = 'sending', attempts = x.attempts + 1, first_try_at = coalesce(x.first_try_at, now()), next_try_at = now() + interval '2 minutes' where x.message_id = o.message_id;
    return query select o.message_id, o.request_id, o.attempts + 1; return;
  end loop;
end $$;
create function team_private.get_message(p_message uuid) returns jsonb   -- only mail being sent right now
language sql stable security definer set search_path = '' as $$
  select to_jsonb(m) - 'search' || jsonb_build_object('attachments', (select coalesce(jsonb_agg(to_jsonb(a) order by a.id), '[]') from team_mail.attachment a where a.message_id = m.id))
  from team_mail.message m join team_mail.outbox o on o.message_id = m.id where m.id = p_message and o.state = 'sending'
$$;
create function team_private.finish_send(p_message uuid, p_result text, p_provider_id text, p_error text) returns void
language plpgsql security definer set search_path = '' as $$
begin   -- 'sent', 'refused' (Resend said no) or 'unsure' (timeout: try again with the same key)
  if p_result = 'sent' and p_provider_id is null then raise exception 'keep the provider id' using errcode = '22023'; end if;
  update team_mail.outbox set provider_id = coalesce(p_provider_id, provider_id), last_error = left(p_error, 500),
    state = case p_result when 'sent' then 'sent' when 'refused' then 'failed' else 'sending' end,
    next_try_at = now() + make_interval(mins => least(2 ^ attempts, 60)::int)
  where message_id = p_message and state = 'sending';
end $$;
-- Moves forward only, so late or repeated events cannot undo a newer state. False: we do not know this id yet, so try the event again.
create function team_private.save_send_event(p_event uuid, p_provider_id text, p_state text, p_rfc_id text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  select message_id into v from team_mail.outbox where provider_id = p_provider_id for update;
  if not found then
    update team.notice set state = case when p_state in ('bounced', 'complained') then 'bounced' else state end where provider_id = p_provider_id;
    if not found then return false; end if;
    update team_mail.event set state = 'done', done_at = now() where id = p_event;
    return true;
  end if;
  update team_mail.outbox set state = p_state where message_id = v
    and array_position(array['sending', 'unknown', 'sent', 'delivered', 'bounced', 'complained'], state) < array_position(array['sending', 'unknown', 'sent', 'delivered', 'bounced', 'complained'], p_state);
  -- One spam complaint, or 3 bounces in an hour, stops team mail before Resend stops the whole account.
  if found and (p_state = 'complained' or (p_state = 'bounced' and (select count(*) from team_mail.event e join team_mail.outbox o on o.provider_id = e.provider_id
      where e.kind = 'email.bounced' and e.created_at > now() - interval '1 hour') >= 3)) then
    update team.setting set mail_paused = true where not mail_paused;
  end if;
  update team_mail.message set rfc_message_id = coalesce(rfc_message_id, p_rfc_id) where id = v;
  update team_mail.event set state = 'done', done_at = now() where id = p_event;
  return true;
end $$;

-- Same key, same email. A grouped notice collects ids until it is picked up; an id that arrives after that starts a new one.
create function team_private.add_notice(p_person uuid, p_kind text, p_class text, p_key text, p_after timestamptz, p_item text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into team.notice as n (person_id, kind, class, dedupe_key, send_after, items)
  values (p_person, p_kind, p_class, p_key, p_after, array_remove(array[p_item], null))
  on conflict (dedupe_key) do update set items = n.items || excluded.items
    where n.state = 'queued' and n.kind = 'task_given' and not n.items @> excluded.items;
  if not found and p_kind = 'task_given' and not exists (select 1 from team.notice where dedupe_key = p_key and items @> array[p_item]) then
    insert into team.notice (person_id, kind, class, dedupe_key, send_after, items)
    values (p_person, p_kind, p_class, p_key || ':' || p_item, p_after, array[p_item]) on conflict do nothing;
  end if;
end $$;
-- Written in the same transaction as the change itself, so neither can happen without the other. Nobody is told about their own action.
create function team_private.notify() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_x text := pg_current_xact_id()::text; v_me uuid := team_private.me(); v_quiet boolean := coalesce(current_setting('team.quiet', true), '') = 'on'; r record;
begin
  case tg_table_name
  when 'person' then
    if tg_op = 'INSERT' then insert into team.notice_setting (person_id) values (new.id); return null; end if;
    if new.status = 'removed' and old.status in ('active', 'paused') then
      perform team_private.add_notice(new.id, 'access_ended', 'S', 'ended:' || new.id, now(), null);
    elsif new.role <> old.role and new.status = 'active' then
      perform team_private.add_notice(new.id, 'level_changed', 'S', 'level:' || new.id || ':' || v_x, now(), new.role);
    end if;
    if new.role = 'owner' and new.status = 'active' and (old.role <> 'owner' or old.status = 'invited') then
      for r in select id from team.person where role = 'owner' and status = 'active' and id <> new.id and id is distinct from v_me loop
        perform team_private.add_notice(r.id, 'owner_added', 'S', 'owner:' || new.id || ':' || r.id || ':' || v_x, now(), new.id::text);
      end loop;
    end if;
  when 'invite' then
    if new.accepted_at is null and new.cancelled_at is null then
      perform team_private.add_notice(new.person_id, 'invite', 'S', 'invite:' || new.person_id || ':' || new.sent_count, now(), new.sent_count::text);
    end if;
  when 'mailbox' then
    if new.status = 'paused' and old.status <> 'paused' and new.holder_id is not null then
      perform team_private.add_notice(new.holder_id, 'inbox_paused', 'S', 'inbox_paused:' || new.id || ':' || v_x, now(), new.id::text);
    end if;
  when 'mailbox_access' then
    if new.why = 'handover' and not v_quiet and new.person_id is distinct from v_me then
      perform team_private.add_notice(new.person_id, 'handed_over', 'S', 'handed:' || new.mailbox_id || ':' || v_x, now(), new.mailbox_id::text);
    elsif new.why = 'holder' and exists (select 1 from team.person where id = new.person_id and status = 'active') then
      perform team_private.add_notice(new.person_id, 'inbox_ready', 'S', 'inbox_ready:' || new.mailbox_id, now(), new.mailbox_id::text);
    end if;
  when 'task' then
    if new.assignee_id is not null and new.assignee_id is distinct from v_me and not v_quiet and new.status not in ('done', 'cancelled')
       and (tg_op = 'INSERT' or new.assignee_id is distinct from old.assignee_id) then
      perform team_private.add_notice(new.assignee_id, 'task_given', 'W', 'task_given:' || new.assignee_id || ':' || floor(extract(epoch from now()) / 600), now() + interval '10 minutes', new.id::text);
    end if;
    if tg_op = 'UPDATE' and new.status = 'review' and old.status <> 'review' and new.contact_id is distinct from v_me and new.contact_id is not null then
      perform team_private.add_notice(new.contact_id, 'task_review', 'W', 'review:' || new.id || ':' || new.version, now(), new.id::text);
    end if;
  when 'timesheet' then
    if new.status is distinct from old.status and new.status in ('approved', 'questioned') and new.person_id is distinct from v_me then
      perform team_private.add_notice(new.person_id, case new.status when 'approved' then 'hours_approved' else 'hours_question' end, 'W', 'hours:' || new.id || ':' || new.version, now(), new.id::text);
    end if;
  when 'lead_assignment' then
    if new.person_id is distinct from v_me and not v_quiet and (tg_op = 'INSERT' or new.person_id <> old.person_id) then
      perform team_private.add_notice(new.person_id, 'lead_given', 'W', 'lead:' || new.lead_id || ':' || new.person_id || ':' || v_x, now(), new.lead_id::text);
    end if;
  when 'setting' then
    if new.mail_paused and not old.mail_paused then
      for r in select id from team.person where role = 'owner' and status = 'active' loop
        perform team_private.add_notice(r.id, 'sending_paused', 'S', 'stopped:' || r.id || ':' || v_x, now(), null);
      end loop;
    end if;
  end case;
  return null;
end $$;
create trigger notify after insert or update on team.person for each row execute function team_private.notify();
create trigger notify after insert or update on team.invite for each row execute function team_private.notify();
create trigger notify after update on team.mailbox for each row execute function team_private.notify();
create trigger notify after insert on team.mailbox_access for each row execute function team_private.notify();
create trigger notify after insert or update on team.task for each row execute function team_private.notify();
create trigger notify after update on team.timesheet for each row execute function team_private.notify();
create trigger notify after insert or update on team.lead_assignment for each row execute function team_private.notify();
create trigger notify after update on team.setting for each row execute function team_private.notify();

create function team_private.next_workday(d date) returns date language sql immutable set search_path = '' as $$
  select d + case extract(isodow from d)::int when 5 then 3 when 6 then 2 else 1 end
$$;
-- Every 5 minutes. Safe to run twice or late: the keys decide. Morning emails can go out until noon if the job was down at 8:00.
create function team_private.check_limits() returns void   -- on its own, so no other job can undo a stop
language plpgsql security definer set search_path = '' as $$
declare c team.setting; v_month integer; v_hour integer; v_key text;
begin
  select * into c from team.setting for update;
  -- Automatic stop, once per month and once per flood day.
  select team_private.sent_since(date_trunc('month', now()), null) + (select count(*) from team_mail.event where kind = 'email.received' and created_at >= date_trunc('month', now()))
    + (select count(*) from team.notice where first_try_at >= date_trunc('month', now())) into v_month;
  select count(*) into v_hour from team_mail.event where kind = 'email.received' and created_at > now() - interval '1 hour';
  v_key := case when v_month >= c.monthly_stop then 'month:' || to_char(now(), 'YYYY-MM') when v_hour >= c.hourly_flood then 'flood:' || to_char(now(), 'YYYY-MM-DD') end;
  if v_key is not null and not v_key = any (c.auto_stops) then
    update team.setting set mail_paused = true, auto_stops = auto_stops || v_key;
  end if;
end $$;
-- p_mail: inboxes are open. While they are not, nobody is told about mail they cannot see yet.
create function team_private.plan_notices(p_mail boolean default true) returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if not pg_try_advisory_xact_lock(hashtext('team.notices')) then return; end if;
  delete from team_private.rate_limit where window_start < now() - interval '2 days';
  for r in select i.person_id, i.sent_count from team.invite i where i.accepted_at is null and i.cancelled_at is null and i.expires_at > now() and i.created_at < now() - interval '3 days' loop
    perform team_private.add_notice(r.person_id, 'invite_reminder', 'S', 'invite_reminder:' || r.person_id, now(), r.sent_count::text);
  end loop;
  -- New mail: unread for 10 minutes and newer than the last email about it; at most hourly, or daily at 8:00.
  for r in
    select p.id, s.new_mail, (now() at time zone p.time_zone) as t, l.at as last_at from team.person p join team.notice_setting s on s.person_id = p.id
    cross join lateral (select max(n.created_at) as at from team.notice n where n.person_id = p.id and n.kind = 'new_mail') l
    where p_mail and p.status = 'active' and s.new_mail <> 'never'
      and exists (select 1 from team_mail.delivery d join team.mailbox_access a on a.mailbox_id = d.mailbox_id and a.person_id = p.id
        where d.folder = 'inbox' and d.created_at <= now() - interval '10 minutes' and d.created_at > coalesce(l.at - interval '10 minutes', '-infinity')
          and not exists (select 1 from team_mail.seen e where e.message_id = d.message_id and e.person_id = p.id)) loop
    if r.new_mail = 'now' and coalesce(r.last_at, '-infinity') < now() - interval '1 hour' then
      perform team_private.add_notice(r.id, 'new_mail', 'W', 'new_mail:' || r.id || ':' || to_char(now(), 'YYYYMMDDHH24MI'), now(), null);
    elsif r.new_mail = 'daily' and extract(hour from r.t) between 8 and 11 then
      perform team_private.add_notice(r.id, 'new_mail', 'W', 'new_mail:' || r.id || ':day:' || r.t::date, now(), null);
    end if;
  end loop;
  -- Task thread: the other side, one email until they open it.
  for r in
    select distinct t.id as task, o.who, coalesce(e.seen_at::text, 'never') as seen from team.task t
    cross join lateral (values (t.assignee_id), (coalesce(t.contact_id, t.created_by))) o(who)
    left join team.task_seen e on e.task_id = t.id and e.person_id = o.who
    where o.who is not null and t.status <> 'cancelled' and exists (select 1 from team.task_message m where m.task_id = t.id and m.author_id <> o.who
      and m.created_at <= now() - interval '10 minutes' and m.created_at > coalesce(e.seen_at, '-infinity')) loop
    perform team_private.add_notice(r.who, 'task_message', 'W', 'thread:' || r.task || ':' || r.who || ':' || r.seen, now(), r.task::text);
  end loop;
  for r in select p.id, p.role, x.t from team.person p cross join lateral (select now() at time zone p.time_zone as t) x where p.status = 'active' and extract(isodow from x.t) < 6 loop
    if extract(hour from r.t) between 8 and 11 then
      perform team_private.add_notice(r.id, 'task_due', 'W', 'due:' || k.id || ':' || r.id || ':' || k.due_on, now(), k.id::text)
        from team.task k where k.assignee_id = r.id and k.status not in ('done', 'cancelled') and k.due_on > r.t::date and k.due_on <= team_private.next_workday(r.t::date);
      if r.role = 'owner' and (exists (select 1 from team.timesheet where status = 'submitted') or (p_mail and exists (select 1 from team_mail.delivery where mailbox_id is null and folder = 'inbox'))
          or exists (select 1 from team.invite where accepted_at is null and cancelled_at is null)) then
        perform team_private.add_notice(r.id, 'owner_morning', 'O', 'morning:' || r.id || ':' || r.t::date, now(), case when not p_mail then 'no_mail' end);
      end if;
    end if;
    if r.role <> 'owner' and extract(isodow from r.t) = 5 and extract(hour from r.t) >= 15
       and not exists (select 1 from team.timesheet s where s.person_id = r.id and s.week_start = date_trunc('week', r.t)::date and s.status in ('submitted', 'approved')) then
      perform team_private.add_notice(r.id, 'hours_reminder', 'W', 'hours_reminder:' || r.id || ':' || date_trunc('week', r.t)::date, now(), null);
    end if;
  end loop;
end $$;
-- Security first. Two workers can never hold the same row, and preferences and access are checked again here.
create function team_private.next_notice(p_mail boolean default true) returns table (notice_id uuid, kind text, email text, language text, role text, items text[], attempts integer)
language plpgsql security definer set search_path = '' as $$
declare n team.notice; p team.person; s team.notice_setting; v_cap boolean;
begin
  select count(*) >= (select notice_daily_limit from team.setting) into v_cap from team.notice x where x.class <> 'S' and x.first_try_at >= team_private.today();
  loop
    select * into n from team.notice x where x.state in ('queued', 'sending') and x.kind <> 'sign_in_code' and (p_mail or x.kind not in ('inbox_ready', 'new_mail')) and x.send_after <= now() and (x.class = 'S' or not v_cap)
      order by (x.class = 'S') desc, x.send_after limit 1 for update skip locked;
    if not found then return; end if;
    if n.first_try_at < now() - interval '23 hours' then update team.notice x set state = 'unknown' where x.id = n.id; continue; end if;
    select * into p from team.person x where x.id = n.person_id;
    select * into s from team.notice_setting x where x.person_id = n.person_id;
    if n.first_try_at is null and not coalesce(case
        when p.status = 'removed' then n.kind = 'access_ended'
        when p.status = 'invited' then n.kind in ('invite', 'invite_reminder') and exists (select 1 from team.invite i
          where i.person_id = p.id and i.cancelled_at is null and i.expires_at > now() and i.sent_count::text = n.items[1])
        when n.kind in ('invite', 'invite_reminder') then false
        when n.class = 'S' then true
        when p.status <> 'active' or n.send_after < now() - interval '24 hours' then false
        when n.kind = 'new_mail' then s.new_mail <> 'never'
        when n.kind like 'hours%' then s.hours
        when n.kind = 'owner_morning' then s.owner_morning and p.role = 'owner'
        else s.tasks end, false) then
      update team.notice x set state = 'cancelled' where x.id = n.id; continue;
    end if;
    update team.notice x set state = 'sending', attempts = x.attempts + 1, first_try_at = coalesce(x.first_try_at, now()), send_after = now() + interval '2 minutes' where x.id = n.id;
    return query select n.id, n.kind, v.personal_email, p.language, p.role, n.items, n.attempts + 1 from team.person_private v where v.person_id = n.person_id;
    return;
  end loop;
end $$;
create function team_private.finish_notice(p_id uuid, p_result text, p_provider_id text, p_error text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_result = 'sent' and p_provider_id is null then raise exception 'keep the provider id' using errcode = '22023'; end if;
  update team.notice set provider_id = coalesce(p_provider_id, provider_id), last_error = left(p_error, 500),
    state = case when p_result = 'sent' then 'sent' when p_result = 'refused' then 'failed' when kind = 'sign_in_code' then 'unknown' else 'sending' end,
    send_after = now() + make_interval(mins => least(2 ^ attempts, 60)::int)
  where id = p_id and state = 'sending';
end $$;

-- The words an email may use, for a notice being sent right now. Nothing here can hold a client name, a budget, a lead or mail content.
-- Null means there is nothing left to say (a task given to someone else, for example): finish it as 'refused' and send nothing.
create function team_private.notice_facts(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare n team.notice; p team.person; f jsonb; v_tasks jsonb; v_from uuid; v_week date; v_prev timestamptz;
begin
  select * into n from team.notice where id = p_id and state = 'sending';
  if not found then return null; end if;
  select * into p from team.person where id = n.person_id;
  f := jsonb_build_object('first_name', split_part(btrim(p.full_name), ' ', 1), 'at', n.created_at, 'time_zone', p.time_zone);
  case
  when n.kind in ('invite', 'invite_reminder') then
    select f || jsonb_build_object('person_id', p.id, 'invited_by', split_part(btrim(o.full_name), ' ', 1), 'expires_at', i.expires_at, 'address', b.address) into f
    from team.invite i join team.person o on o.id = i.invited_by left join team.mailbox b on b.holder_id = p.id where i.person_id = p.id;
  when n.kind in ('inbox_ready', 'inbox_paused') then
    select f || jsonb_build_object('address', b.address) into f from team.mailbox b where b.holder_id = p.id;
  when n.kind = 'level_changed' then
    f := f || jsonb_build_object('role', n.items[1]);
  when n.kind = 'owner_added' then
    select f || jsonb_build_object('new_owner', split_part(btrim(o.full_name), ' ', 1)) into f from team.person o where o.id::text = n.items[1];
  when n.kind = 'handed_over' then
    f := f || jsonb_build_object(
      'from', (select split_part(btrim(o.full_name), ' ', 1) from team.person o where o.id::text = n.items[1]),
      'tasks', coalesce((select substr(x, 7)::int from unnest(n.items) x where x like 'tasks:%'), 0),
      'leads', coalesce((select substr(x, 7)::int from unnest(n.items) x where x like 'leads:%'), 0),
      'addresses', (select coalesce(jsonb_agg(b.address order by b.address), '[]') from team.mailbox b join team.mailbox_access a on a.mailbox_id = b.id
                    where a.person_id = p.id and b.id::text = any (n.items)));
  when n.kind in ('task_given', 'task_message', 'task_due', 'task_review') then
    select jsonb_agg(jsonb_build_object('title', t.title, 'due_on', t.due_on, 'steps', s.total, 'steps_open', s.open,
        'from', case when p.role = 'subcontractor' and x.who is distinct from t.contact_id then 'Awesoon'
                     else coalesce((select split_part(btrim(o.full_name), ' ', 1) from team.person o where o.id = x.who), 'Awesoon') end,
        'contact', (select split_part(btrim(o.full_name), ' ', 1) from team.person o where o.id = t.contact_id)) order by t.due_on, t.id) into v_tasks
    from team.task t
    cross join lateral (select count(*) as total, count(*) filter (where done_at is null) as open from team.task_step where task_id = t.id) s
    cross join lateral (select case n.kind
      when 'task_message' then (select m.author_id from team.task_message m where m.task_id = t.id and m.author_id <> p.id order by m.created_at desc limit 1)
      when 'task_review' then t.assignee_id
      else (select l.actor_id from team.audit_log l where l.entity = 'task' and l.entity_id = t.id::text and l.detail ? 'assignee_id' order by l.id desc limit 1) end as who) x
    where t.id::text = any (n.items) and t.status <> 'cancelled'
      and case n.kind when 'task_review' then t.contact_id = p.id and t.status = 'review'
                      when 'task_message' then p.id in (t.assignee_id, coalesce(t.contact_id, t.created_by))
                      else t.assignee_id = p.id and t.status <> 'done' end;
    if v_tasks is null then return null; end if;
    f := f || jsonb_build_object('tasks', v_tasks);
  when n.kind like 'hours%' then
    if n.kind = 'hours_reminder' then v_week := date_trunc('week', n.created_at at time zone p.time_zone)::date;
    else select s.week_start, s.decided_by into v_week, v_from from team.timesheet s where s.id::text = n.items[1] and s.person_id = p.id; end if;
    f := f || jsonb_build_object('week', v_week, 'days', (select jsonb_agg(coalesce(d.m, 0) order by g) from generate_series(0, 6) g
        left join lateral (select sum(e.minutes) as m from team.time_entry e join team.timesheet s on s.id = e.timesheet_id where s.person_id = p.id and s.week_start = v_week and e.work_date = v_week + g) d on true),
      'minutes', (select coalesce(sum(e.minutes), 0) from team.time_entry e join team.timesheet s on s.id = e.timesheet_id where s.person_id = p.id and s.week_start = v_week),
      'from', case when p.role = 'subcontractor' then 'Awesoon' else (select split_part(btrim(o.full_name), ' ', 1) from team.person o where o.id = v_from) end);
  when n.kind = 'lead_given' then
    select f || jsonb_build_object('from', coalesce(split_part(btrim(o.full_name), ' ', 1), 'Awesoon')) into f from (select 1) one
    left join team.person o on o.id = (select l.actor_id from team.audit_log l where l.entity = 'lead_assignment' and l.entity_id = n.items[1] order by l.id desc limit 1);
  when n.kind = 'new_mail' then
    select max(x.created_at) into v_prev from team.notice x where x.person_id = p.id and x.kind = 'new_mail' and x.created_at < n.created_at;
    f := f || jsonb_build_object('count', (select count(distinct d.message_id) from team_mail.delivery d join team.mailbox_access a on a.mailbox_id = d.mailbox_id and a.person_id = p.id
      where d.folder = 'inbox' and d.created_at > coalesce(v_prev - interval '10 minutes', '-infinity')
        and not exists (select 1 from team_mail.seen e where e.message_id = d.message_id and e.person_id = p.id)));
    if f ->> 'count' = '0' then return null; end if;
  when n.kind = 'owner_morning' then
    f := f || jsonb_build_object('minutes', (select coalesce(sum(e.minutes), 0) from team.time_entry e join team.timesheet s on s.id = e.timesheet_id where s.status = 'submitted'),
      'unclaimed', (select count(*) from team_mail.delivery where mailbox_id is null and folder = 'inbox' and not 'no_mail' = any (n.items)),
      'invites', (select count(*) from team.invite where accepted_at is null and cancelled_at is null));
    if f ->> 'minutes' = '0' and f ->> 'unclaimed' = '0' and f ->> 'invites' = '0' then return null; end if;
  when n.kind = 'sending_paused' then
    f := f || jsonb_build_object('sent_today', team_private.sent_since(team_private.today(), null), 'daily_limit', (select daily_limit from team.setting));
  else null;
  end case;
  return f;
end $$;

-- Postgres lets everyone run a new function by default. Every migration ends with this block.
revoke execute on all functions in schema team, team_mail, team_private from public, anon, authenticated, service_role;
grant execute on all functions in schema team to team_app;
grant execute on function team_private.claim(text), team_private.me(), team_private.my_role(), team_private.is_member(uuid), team_private.can_see_task(uuid),
  team_private.can_use(uuid, uuid), team_private.can_read_mail(uuid), team_private.can_send_mail(uuid), team_private.can_see_message(uuid) to team_app;
grant execute on function team_private.hit(text, integer, integer), team_private.start_code(text, uuid), team_private.invite_email(bytea), team_private.invite_card(bytea), team_private.notice_facts(uuid),
  team_private.start_session(uuid, uuid, bytea), team_private.accept_invite(bytea, uuid, uuid, bytea), team_private.finish_upload(uuid, boolean, text),
  team_private.add_event(text, text, text, jsonb), team_private.next_event(), team_private.fail_event(uuid, text),
  team_private.save_received(uuid, text, text, bigint, jsonb, jsonb), team_private.next_send(), team_private.get_message(uuid),
  team_private.finish_send(uuid, text, text, text), team_private.save_send_event(uuid, text, text, text),
  team_private.skip_event(uuid), team_private.check_mail(boolean), team_private.check_limits(), team_private.plan_notices(boolean), team_private.next_notice(boolean), team_private.finish_notice(uuid, text, text, text) to team_worker;
