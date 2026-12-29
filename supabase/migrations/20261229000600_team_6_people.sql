-- Moves everything one person holds. Every inbox they could read ends up with an active reader.
create function team_private.move_inboxes(p_from uuid, p_to uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  update team_mail.outbox set state = 'cancelled' where sent_by = p_from and state = 'queued';
  for r in select b.id, b.kind, coalesce(a.can_send, false) can_send from team.mailbox b
           left join team.mailbox_access a on a.mailbox_id = b.id and a.person_id = p_from
           where b.holder_id = p_from or a.person_id is not null loop
    delete from team.mailbox_access where mailbox_id = r.id and person_id = p_from;
    update team.mailbox set holder_id = null, status = case when status = 'reserved' then 'active' else status end where id = r.id and holder_id = p_from;
    if not exists (select 1 from team.mailbox_access a join team.person p on p.id = a.person_id
                   where a.mailbox_id = r.id and p.status = 'active' and p.role in ('owner', 'staff')) then
      insert into team.mailbox_access (mailbox_id, person_id, can_send, granted_by, why)
      values (r.id, p_to, r.kind = 'shared' and r.can_send, team_private.me(), case when r.kind = 'shared' then 'shared' else 'handover' end)
      on conflict (mailbox_id, person_id) do nothing;
    end if;
  end loop;
end $$;
create function team_private.need_receiver(p uuid, p_not uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p is null or p = p_not or not exists (select 1 from team.person where id = p and status = 'active' and role in ('owner', 'staff')) then
    raise exception 'choose an active owner or staff member' using errcode = '22023';
  end if;
end $$;
create function team_private.end_sessions(p_person uuid) returns void
language sql security definer set search_path = '' as $$
  update team.session set ended_at = now() where person_id = p_person and ended_at is null
$$;

create function team.remove_person(p_person uuid, p_mail_to uuid, p_tasks_to uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner(); v_moved integer; v_leads integer;
begin
  perform set_config('team.quiet', 'on', true);   -- one 'handed over' email, not one per task
  perform team_private.need_receiver(p_mail_to, p_person);
  perform team_private.need_receiver(p_tasks_to, p_person);
  if not exists (select 1 from team.person where id = p_person and status <> 'removed') then
    raise exception 'person not found' using errcode = 'P0002';
  end if;
  insert into team.project_member (project_id, person_id)
    select distinct project_id, p_tasks_to from team.task
    where p_person in (assignee_id, contact_id) and status not in ('done', 'cancelled') on conflict do nothing;
  update team.task set assignee_id = case when assignee_id = p_person then p_tasks_to else assignee_id end,
                       contact_id = case when contact_id = p_person then p_tasks_to else contact_id end
    where p_person in (assignee_id, contact_id) and status not in ('done', 'cancelled');
  get diagnostics v_moved = row_count;
  update team.lead_assignment set person_id = p_tasks_to where person_id = p_person;
  get diagnostics v_leads = row_count;
  update team.timesheet set status = 'submitted', submitted_at = now(), version = version + 1
    where person_id = p_person and status in ('draft', 'questioned') and exists (select 1 from team.time_entry e where e.timesheet_id = team.timesheet.id);
  delete from team.project_member where person_id = p_person;
  perform team_private.move_inboxes(p_person, p_mail_to);
  -- One email per receiver: who left, how much came with it, which inboxes.
  insert into team.notice (person_id, kind, class, dedupe_key, items)
  select x.id, 'handed_over', 'S', 'handed_from:' || p_person || ':' || x.id, array[p_person::text, 'tasks:' || x.tasks, 'leads:' || x.leads] || x.boxes
  from (select r.id, case when r.id = p_tasks_to then v_moved else 0 end as tasks, case when r.id = p_tasks_to then v_leads else 0 end as leads,
               array(select a.mailbox_id::text from team.mailbox_access a where a.person_id = r.id and a.granted_at = now()) as boxes
        from (select distinct unnest(array[p_mail_to, p_tasks_to]) as id) r) x
  where x.id <> v_me and (x.tasks + x.leads > 0 or cardinality(x.boxes) > 0) on conflict (dedupe_key) do nothing;
  update team.invite set cancelled_at = now() where person_id = p_person and accepted_at is null and cancelled_at is null;
  perform team_private.end_sessions(p_person);
  update team.notice set state = 'cancelled' where person_id = p_person and state = 'queued';
  update team.person set status = 'removed', removed_at = now(), user_id = null where id = p_person;
  perform set_config('team.quiet', '', true);
end $$;

create function team.set_role(p_person uuid, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner(); v_to uuid;
begin
  update team.person set role = p_role where id = p_person and status <> 'removed';
  if not found then raise exception 'person not found' using errcode = 'P0002'; end if;
  if p_role = 'subcontractor' then
    -- The acting owner takes what a subcontractor may not hold. If they changed themselves, another owner does.
    select id into v_to from team.person where role = 'owner' and status = 'active' order by (id = v_me) desc, created_at limit 1;
    delete from team.project_member where person_id = p_person;
    update team.lead_assignment set person_id = v_to where person_id = p_person;
    update team.task set contact_id = v_to where status not in ('done', 'cancelled')
      and (contact_id = p_person or (assignee_id = p_person and contact_id is null));
    insert into team.mailbox_access (mailbox_id, person_id, can_send, granted_by, why)
      select a.mailbox_id, v_to, a.can_send, v_me, a.why from team.mailbox_access a join team.mailbox b on b.id = a.mailbox_id
      where a.person_id = p_person and b.holder_id is distinct from p_person
        and not exists (select 1 from team.mailbox_access o join team.person p on p.id = o.person_id
                        where o.mailbox_id = a.mailbox_id and o.person_id <> p_person and p.status = 'active' and p.role in ('owner', 'staff'))
      on conflict do nothing;
    delete from team.mailbox_access a using team.mailbox b
      where a.mailbox_id = b.id and a.person_id = p_person and b.holder_id is distinct from p_person;
  elsif p_role = 'staff' then
    insert into team.project_member (project_id, person_id)
      select distinct project_id, p_person from team.task where p_person in (assignee_id, contact_id) and status not in ('done', 'cancelled') on conflict do nothing;
  end if;
end $$;
create function team.set_paused(p_person uuid, p_paused boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner();
begin
  update team.person set status = case when p_paused then 'paused' else 'active' end where id = p_person and status in ('active', 'paused');
  if not found then raise exception 'person not found' using errcode = 'P0002'; end if;
  if p_paused then
    perform team_private.end_sessions(p_person);
    update team_mail.outbox set state = 'cancelled' where sent_by = p_person and state = 'queued';
  end if;
end $$;
create function team.sign_out(p_scope text) returns void   -- 'me' on this device, 'mine' everywhere, 'everyone' for an owner
language plpgsql security definer set search_path = '' as $$
begin
  if p_scope = 'everyone' then perform team_private.as_owner(); end if;
  update team.session set ended_at = now() where ended_at is null and case p_scope
    when 'everyone' then true when 'mine' then person_id = team_private.me()
    when 'me' then id = team_private.claim('session_id')::uuid and person_id = team_private.me() else false end;
end $$;

-- Mail that came to this address before it had an inbox moves in, so owners stop seeing it.
create function team_private.move_in(p_mailbox uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare d record; v uuid;
begin
  for d in select x.id, x.created_at, m.subject from team_mail.delivery x join team_mail.message m on m.id = x.message_id
    where x.mailbox_id is null and x.address = (select address from team.mailbox where id = p_mailbox) order by x.created_at for update of x loop
    insert into team_mail.thread (mailbox_id, subject, last_message_at) values (p_mailbox, d.subject, d.created_at) returning id into v;
    update team_mail.delivery set mailbox_id = p_mailbox, thread_id = v where id = d.id;
  end loop;
end $$;
-- Reuses a reserved address that never got mail. Any address that was ever used is refused.
create function team_private.take_address(p_address text, p_person uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_address text := lower(btrim(p_address)) || '@awesoontechnologies.com'; b team.mailbox; v uuid;
begin
  if exists (select 1 from team_private.reserved_name where name = split_part(v_address, '@', 1)) then
    raise exception 'this address is reserved' using errcode = '22023';
  end if;
  select * into b from team.mailbox where address = v_address for update;
  if not found then
    insert into team.mailbox (address, kind, holder_id) values (v_address, 'personal', p_person) returning id into v;
  elsif b.kind = 'personal' and b.holder_id is null and b.status = 'reserved'
        and not exists (select 1 from team_mail.delivery d where d.mailbox_id = b.id) then
    update team.mailbox set holder_id = p_person where id = b.id returning id into v;
  else
    raise exception 'this address is taken' using errcode = '23505';
  end if;
  insert into team.mailbox_access (mailbox_id, person_id, can_send, granted_by, why) values (v, p_person, true, team_private.me(), 'holder');
  perform team_private.move_in(v);
  return v;
end $$;
-- What the invite screen shows while someone types. take_address has the last word.
create function team.address_state(p_address text, p_shared boolean) returns text
language plpgsql stable security definer set search_path = '' as $$
declare v_address text := lower(btrim(p_address)); b team.mailbox;
begin
  perform team_private.as_owner();
  if not p_shared and exists (select 1 from team_private.reserved_name where name = v_address) then return 'reserved'; end if;
  select * into b from team.mailbox where address = v_address || '@awesoontechnologies.com';
  if not found or (not p_shared and b.kind = 'personal' and b.holder_id is null and b.status = 'reserved'
    and not exists (select 1 from team_mail.delivery d where d.mailbox_id = b.id)) then return 'free'; end if;
  return 'taken';
end $$;
create function team.create_invite(p_person uuid, p_name text, p_title text, p_email text, p_role text, p_language text, p_address text, p_token_hash bytea) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner(); v uuid := p_person; v_email text := lower(btrim(p_email));
begin
  if exists (select 1 from team.person_private x join team.person p on p.id = x.person_id where x.personal_email = v_email and p.status <> 'removed') then
    raise exception 'this person is already here; send their invite again' using errcode = '23505';
  end if;
  insert into team.person (id, full_name, job_title, role, language) values (v, btrim(p_name), p_title, p_role, p_language);
  insert into team.person_private (person_id, personal_email) values (v, v_email);
  insert into team.invite (person_id, token_hash, invited_by) values (v, p_token_hash, v_me);
  if p_address is not null then perform team_private.take_address(p_address, v); end if;
  return v;
end $$;
create function team.resend_invite(p_person uuid, p_count integer, p_token_hash bytea) returns void   -- also revives an expired one; the old link stops
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner();
begin
  update team.invite set token_hash = p_token_hash, expires_at = now() + interval '7 days', sent_count = p_count
  where person_id = p_person and sent_count = p_count - 1 and accepted_at is null and cancelled_at is null;
  if not found then raise exception 'no open invite' using errcode = 'P0002'; end if;
end $$;
create function team.cancel_invite(p_person uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner(); v_box uuid;
begin
  if not exists (select 1 from team.person where id = p_person and status = 'invited') then
    raise exception 'no open invite' using errcode = 'P0002';
  end if;
  select id into v_box from team.mailbox where holder_id = p_person;
  perform team.remove_person(p_person, v_me, v_me);
  if v_box is not null and not exists (select 1 from team_mail.delivery where mailbox_id = v_box) then
    delete from team.mailbox_access where mailbox_id = v_box;
    update team.mailbox set status = 'reserved' where id = v_box;   -- never used, so it can be given again
  end if;
end $$;

create function team.create_mailbox(p_person uuid, p_address text) returns uuid   -- an inbox for someone already here
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner(); v uuid; v_status text;
begin
  select status into v_status from team.person where id = p_person and status in ('invited', 'active');
  if not found then raise exception 'person not found' using errcode = 'P0002'; end if;
  v := team_private.take_address(p_address, p_person);
  if v_status = 'active' then update team.mailbox set status = 'active' where id = v; end if;
  return v;
end $$;
create function team.create_shared_mailbox(p_address text, p_first_reader uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner(); v uuid;
begin
  perform team_private.need_receiver(p_first_reader, null);
  insert into team.mailbox (address, kind, status) values (lower(btrim(p_address)) || '@awesoontechnologies.com', 'shared', 'active') returning id into v;
  insert into team.mailbox_access (mailbox_id, person_id, can_send, granted_by, why) values (v, p_first_reader, true, v_me, 'shared');
  perform team_private.move_in(v);
  return v;
end $$;
create function team.share_mailbox(p_mailbox uuid, p_person uuid, p_can_send boolean) returns void   -- shared inboxes only
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner();
begin
  if not exists (select 1 from team.mailbox where id = p_mailbox and kind = 'shared') then
    perform team_private.refuse('a personal inbox can only be handed over');
  end if;
  perform team_private.need_receiver(p_person, null);
  insert into team.mailbox_access (mailbox_id, person_id, can_send, granted_by, why) values (p_mailbox, p_person, p_can_send, v_me, 'shared')
  on conflict (mailbox_id, person_id) do update set can_send = excluded.can_send, granted_by = excluded.granted_by;
end $$;
create function team.unshare_mailbox(p_mailbox uuid, p_person uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner();
begin
  if not exists (select 1 from team.mailbox where id = p_mailbox and kind = 'shared') then
    perform team_private.refuse('a personal inbox can only be handed over');
  end if;
  if not exists (select 1 from team.mailbox_access a join team.person p on p.id = a.person_id
                 where a.mailbox_id = p_mailbox and a.person_id <> p_person and p.status = 'active') then
    raise exception 'someone must still answer this inbox' using errcode = '23514';
  end if;
  update team_mail.outbox set state = 'cancelled' where sent_by = p_person and mailbox_id = p_mailbox and state = 'queued';
  delete from team.mailbox_access where mailbox_id = p_mailbox and person_id = p_person;
end $$;
-- Only after the holder has left. While someone still works here, nobody else can open their inbox, not even an owner.
-- It ends every current reader's access. The new reader answers from their own address.
create function team.hand_over_mailbox(p_mailbox uuid, p_to uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner(); b team.mailbox;
begin
  select * into b from team.mailbox where id = p_mailbox for update;
  if not found or b.kind <> 'personal' then raise exception 'not a personal inbox' using errcode = '22023'; end if;
  if b.holder_id is not null then perform team_private.refuse('this person still works here'); end if;
  perform team_private.need_receiver(p_to, null);
  update team_mail.outbox set state = 'cancelled' where mailbox_id = p_mailbox and state = 'queued';
  delete from team.mailbox_access where mailbox_id = p_mailbox;
  insert into team.mailbox_access (mailbox_id, person_id, can_send, granted_by, why) values (p_mailbox, p_to, false, v_me, 'handover');
end $$;
create function team.set_mailbox_status(p_mailbox uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner();
begin
  if p_status not in ('active', 'paused', 'archived') then raise exception 'bad status' using errcode = '22023'; end if;
  if p_status = 'archived' and exists (select 1 from team.mailbox where id = p_mailbox and holder_id is not null) then
    raise exception 'hand this inbox over first' using errcode = '22023';
  end if;
  if p_status <> 'active' then update team_mail.outbox set state = 'cancelled' where mailbox_id = p_mailbox and state = 'queued'; end if;
  update team.mailbox set status = p_status where id = p_mailbox and status <> 'reserved';
end $$;
create function team.set_setting(p_name text, p_value integer) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner();
begin
  case p_name
    when 'dashboard_paused' then update team.setting set dashboard_paused = p_value <> 0;
    when 'mail_paused' then update team.setting set mail_paused = p_value <> 0;
    when 'daily_limit' then update team.setting set daily_limit = p_value;
    else raise exception 'no such setting' using errcode = '22023';
  end case;
end $$;
create function team.directory() returns table (id uuid, name text, job_title text, role text, status text, address text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.full_name, p.job_title, p.role, p.status, b.address
  from team.person p left join team.mailbox b on b.holder_id = p.id
  where team_private.my_role() in ('owner', 'staff') and p.status in ('invited', 'active', 'paused')
$$;
