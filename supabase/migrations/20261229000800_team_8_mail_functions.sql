create function team_private.sent_since(p_since timestamptz, p_person uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(recipients), 0)::int from team_mail.outbox
  where created_at >= p_since and state <> 'cancelled' and (p_person is null or sent_by = p_person)
$$;
create function team_private.today() returns timestamptz language sql stable set search_path = '' as $$
  select date_trunc('day', now() at time zone 'America/Vancouver') at time zone 'America/Vancouver'
$$;
create function team.start_attachment(p_draft uuid, p_name text, p_mime text, p_bytes bigint) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  perform 1 from team_mail.draft where id = p_draft and author_id = team_private.me() and team_private.can_send_mail(mailbox_id) for update;
  if not found then perform team_private.refuse('not your draft'); end if;
  if p_bytes + (select coalesce(sum(bytes), 0) from team_mail.attachment where draft_id = p_draft and status <> 'rejected') > 20971520 then
    raise exception 'files are over 20 MB' using errcode = '22023';
  end if;
  insert into team_mail.attachment (draft_id, name, mime, bytes) values (p_draft, p_name, p_mime, p_bytes) returning id into v;
  return v;
end $$;

create function team.drop_attachment(p_file uuid) returns void   -- only from a draft of your own, never from sent mail
language plpgsql security definer set search_path = '' as $$
begin
  delete from team_mail.attachment a using team_mail.draft d where a.id = p_file and d.id = a.draft_id and d.author_id = team_private.me();
  if not found then perform team_private.refuse('not your draft'); end if;
end $$;

-- One request id makes one email, whatever is tapped or retried. From comes from the inbox row.
create function team.send_draft(p_draft uuid, p_version integer, p_request uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare d team_mail.draft; c team.setting; r team_mail.message; b team.mailbox; v uuid; v_thread uuid; v_from uuid; n integer; v_me uuid := team_private.me();
begin
  if v_me is null then perform team_private.refuse('not signed in'); end if;
  perform pg_advisory_xact_lock(hashtext('team.send'));   -- two sends at the limit cannot both pass
  select message_id into v from team_mail.outbox where request_id = p_request and sent_by = v_me;
  if found then return v; end if;
  select * into d from team_mail.draft where id = p_draft and author_id = v_me for update;
  if not found or not team_private.can_send_mail(d.mailbox_id) then perform team_private.refuse('not allowed to send'); end if;
  if d.version is distinct from p_version then raise exception 'changed elsewhere' using errcode = 'TM409'; end if;
  if exists (select 1 from team_mail.attachment where draft_id = d.id and status = 'pending') then raise exception 'a file is still uploading' using errcode = '22023'; end if;
  select * into c from team.setting;
  n := cardinality(d.to_addresses) + cardinality(d.cc_addresses) + cardinality(d.bcc_addresses);
  if c.mail_paused then raise exception 'sending is stopped' using errcode = 'TM429'; end if;
  if n = 0 or n > c.message_recipient_limit then raise exception 'check who this goes to' using errcode = '22023'; end if;
  if team_private.sent_since(team_private.today(), null) + n > c.daily_limit
     or team_private.sent_since(now() - interval '1 hour', v_me) + n > c.person_hourly_limit
     or team_private.sent_since(team_private.today(), v_me) + n > (select case when joined_at > now() - interval '7 days' then c.new_person_daily_limit else c.person_daily_limit end from team.person where id = v_me) then
    raise exception 'daily or hourly limit reached' using errcode = 'TM429';
  end if;
  select * into b from team.mailbox where id = d.mailbox_id;
  if d.reply_to_id is not null then
    if not team_private.can_see_message(d.reply_to_id) then perform team_private.refuse('not allowed'); end if;
    select * into r from team_mail.message where id = d.reply_to_id;
    select thread_id into v_thread from team_mail.delivery where message_id = r.id and mailbox_id = b.id;
    if v_thread is null then   -- answering a handed-over inbox: a new conversation here, linked to the old one
      select dl.thread_id into v_from from team_mail.delivery dl where dl.message_id = r.id and team_private.can_read_mail(dl.mailbox_id) limit 1;
      select id into v_thread from team_mail.thread where mailbox_id = b.id and continued_from = v_from;
    end if;
  end if;
  if v_thread is null then
    insert into team_mail.thread (mailbox_id, subject, continued_from) values (b.id, d.subject, v_from) returning id into v_thread;
  end if;
  insert into team_mail.message (direction, in_reply_to, reference_ids, from_address, from_name, to_addresses, cc_addresses, bcc_addresses, subject, body_text)
  values ('out', r.rfc_message_id, case when r.rfc_message_id is null then '{}' else coalesce(r.reference_ids, '{}') || r.rfc_message_id end,
          b.address, (select full_name from team.person where id = v_me), d.to_addresses, d.cc_addresses, d.bcc_addresses, d.subject, d.body_text) returning id into v;
  insert into team_mail.delivery (message_id, address, mailbox_id, thread_id, folder) values (v, b.address, b.id, v_thread, 'sent');
  insert into team_mail.outbox (message_id, mailbox_id, sent_by, request_id, recipients) values (v, b.id, v_me, p_request, n);
  update team_mail.attachment set message_id = v, draft_id = null where draft_id = d.id and status = 'ready';
  update team_mail.thread set last_message_at = now() where id = v_thread;
  delete from team_mail.draft where id = d.id;
  return v;
end $$;
create function team.move_thread(p_thread uuid, p_folder text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_folder not in ('inbox', 'archive', 'spam') then raise exception 'bad folder' using errcode = '22023'; end if;
  update team_mail.delivery set folder = p_folder where thread_id = p_thread and folder <> 'sent' and team_private.can_read_mail(mailbox_id);
  if not found then perform team_private.refuse('not your mail'); end if;
end $$;
create function team.claim_mail(p_delivery uuid, p_mailbox uuid) returns void   -- Unclaimed: give it to someone
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner(); d team_mail.delivery; v_thread uuid;
begin
  select * into d from team_mail.delivery where id = p_delivery for update;
  if not found or d.mailbox_id is not null or not team_private.nobody_has(d.message_id) then raise exception 'already given to someone' using errcode = 'TM409'; end if;
  -- A hidden copy may belong to someone who works here. An owner can pass it on to one person, but not take it, nor put it where they could add themselves later.
  if d.address = 'not named' and not exists (select 1 from team.mailbox where id = p_mailbox and kind = 'personal' and holder_id <> v_me) then perform team_private.refuse('give it to someone else'); end if;
  if not exists (select 1 from team.mailbox b join team.mailbox_access a on a.mailbox_id = b.id where b.id = p_mailbox and b.status <> 'archived') then raise exception 'no such inbox' using errcode = 'P0002'; end if;
  insert into team_mail.thread (mailbox_id, subject) select p_mailbox, subject from team_mail.message where id = d.message_id returning id into v_thread;
  update team_mail.delivery set mailbox_id = p_mailbox, thread_id = v_thread where id = d.id;
  perform team_private.log('claim', 'delivery', d.id::text, jsonb_build_object('mailbox_id', p_mailbox));
end $$;
-- What waits for an owner. Of a hidden copy only the sender and the time show, because we cannot tell who it was for.
create function team.unclaimed() returns table (id uuid, who text, subject text, at timestamptz, address text, files boolean, hidden boolean)
language sql stable security definer set search_path = '' as $$
  select d.id, coalesce(m.from_name, m.from_address), case when h.hidden then '' else m.subject end, d.created_at, d.address,
    not h.hidden and exists (select 1 from team_mail.attachment a where a.message_id = m.id), h.hidden
  from team_mail.delivery d join team_mail.message m on m.id = d.message_id cross join lateral (select d.address = 'not named' as hidden) h
  where d.mailbox_id is null and team_private.nobody_has(d.message_id) and team_private.my_role() = 'owner' order by d.created_at desc
$$;
create function team.who_is_replying(p_thread uuid) returns table (first_name text)
language sql stable security definer set search_path = '' as $$
  select distinct split_part(p.full_name, ' ', 1) from team_mail.thread t
  join team_mail.delivery x on x.thread_id = t.id
  join team_mail.draft d on d.reply_to_id = x.message_id and d.mailbox_id = t.mailbox_id and d.updated_at > now() - interval '2 minutes'
  join team.person p on p.id = d.author_id
  where t.id = p_thread and team_private.can_read_mail(t.mailbox_id) and d.author_id <> team_private.me()
$$;
create function team.mail_health() returns table (sent_today integer, daily_limit integer, stopped boolean, last_received_at timestamptz, stuck integer, unclaimed integer)
language sql stable security definer set search_path = '' as $$
  select team_private.sent_since(team_private.today(), null), c.daily_limit, c.mail_paused,
    (select max(done_at) from team_mail.event where kind = 'email.received'),
    (select count(*)::int from team_mail.event where state <> 'done' and created_at < now() - interval '24 hours'),
    (select count(*)::int from team_mail.delivery d where d.mailbox_id is null and team_private.nobody_has(d.message_id))
  from team.setting c where team_private.my_role() = 'owner'
$$;
