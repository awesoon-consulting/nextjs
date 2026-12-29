create function team_private.is_member(p_project uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(team_private.my_role() = 'owner' or (team_private.my_role() = 'staff' and exists (
    select 1 from team.project_member m where m.project_id = p_project and m.person_id = team_private.me())), false)
$$;
create function team_private.can_see_task(p_task uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from team.task t where t.id = p_task
    and ((t.assignee_id = team_private.me() and t.status <> 'cancelled') or team_private.is_member(t.project_id)))
$$;
-- Files and time: the whole project for owners and members, one assigned task for anyone else.
create function team_private.can_use(p_project uuid, p_task uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select team_private.is_member(p_project)
    or exists (select 1 from team.task t where t.id = p_task and t.project_id = p_project and team_private.can_see_task(t.id))
$$;
-- While a personal inbox has a holder, only the holder can read it, even if a wrong access row exists.
create function team_private.can_read_mail(p_mailbox uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from team.mailbox_access a join team.mailbox b on b.id = a.mailbox_id
    where a.mailbox_id = p_mailbox and a.person_id = team_private.me()
      and (b.holder_id = a.person_id or (b.holder_id is null and team_private.my_role() in ('owner', 'staff'))))
$$;
create function team_private.can_send_mail(p_mailbox uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select team_private.can_read_mail(p_mailbox) and exists (
    select 1 from team.mailbox_access a join team.mailbox b on b.id = a.mailbox_id
    where a.mailbox_id = p_mailbox and a.person_id = team_private.me() and a.can_send and b.status = 'active')
$$;
-- Unclaimed means nobody here has it. Once one person does, a second address on the same email shows owners nothing.
create function team_private.nobody_has(p_message uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from team_mail.delivery where message_id = p_message and mailbox_id is not null)
$$;
create function team_private.can_see_message(p_message uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from team_mail.delivery d where d.message_id = p_message
    and case when d.mailbox_id is null then d.address <> 'not named' and team_private.my_role() = 'owner' and team_private.nobody_has(p_message) else team_private.can_read_mail(d.mailbox_id) end)
$$;

do $$ declare t text; begin
  foreach t in array array['team.setting','team.person','team.person_private','team.session','team.audit_log','team.project',
    'team.project_private','team.project_member','team.task','team.task_step','team.file','team.task_message','team.task_seen',
    'team.timesheet','team.time_entry','team.lead_assignment','team.mailbox','team.mailbox_access','team.invite',
    'team_mail.event','team_mail.original','team_mail.message','team_mail.thread','team_mail.delivery','team_mail.seen',
    'team_mail.blocked_sender','team_mail.draft','team_mail.attachment','team_mail.outbox',
    'team.notice_setting','team.notice','team_private.rate_limit','team_private.reserved_name','team_private.migration'] loop
    execute format('alter table %s enable row level security', t);
  end loop;
end $$;
-- Not granted at all: rate limits, reserved names, inbound events, originals.
grant select on team.setting, team.person, team.person_private, team.session, team.audit_log, team.project, team.project_private,
  team.project_member, team.task, team.task_step, team.file, team.task_message, team.task_seen, team.timesheet, team.time_entry,
  team.lead_assignment, team.mailbox, team.mailbox_access to team_app;
grant select (id, person_id, expires_at, sent_count, invited_by, created_at, accepted_at, cancelled_at) on team.invite to team_app;  -- no token hash
grant select on team_mail.message, team_mail.thread, team_mail.delivery, team_mail.seen, team_mail.blocked_sender,
  team_mail.draft, team_mail.attachment, team_mail.outbox to team_app;

-- People. No insert or delete grant, and only two harmless columns can be updated.
create policy r on team.setting for select to team_app using ((select team_private.my_role()) = 'owner');
create policy r on team.person for select to team_app
  using (id = (select team_private.me()) or (select team_private.my_role()) in ('owner', 'staff'));
create policy u on team.person for update to team_app using (id = (select team_private.me())) with check (id = (select team_private.me()));
grant update (language, time_zone) on team.person to team_app;
create policy r on team.person_private for select to team_app
  using (person_id = (select team_private.me()) or (select team_private.my_role()) = 'owner');
create policy r on team.session for select to team_app using (person_id = (select team_private.me()));
create policy r on team.audit_log for select to team_app using ((select team_private.my_role()) = 'owner');
create policy r on team.invite for select to team_app using ((select team_private.my_role()) = 'owner');

create policy own on team.notice_setting for all to team_app
  using (person_id = (select team_private.me())) with check (person_id = (select team_private.me()));
grant select, update (new_mail, tasks, hours, owner_morning) on team.notice_setting to team_app;
-- An owner can see whether an invite went out. Everyone else sees only their own.
create policy r on team.notice for select to team_app
  using (person_id = (select team_private.me()) or ((select team_private.my_role()) = 'owner' and kind like 'invite%'));
grant select (id, person_id, kind, state, created_at) on team.notice to team_app;

-- Work. A subcontractor has no path to project, project_private or project_member.
create policy r on team.project for select to team_app using (team_private.is_member(id));
create policy w on team.project for all to team_app
  using ((select team_private.my_role()) = 'owner') with check ((select team_private.my_role()) = 'owner');
grant insert, update on team.project to team_app;
create policy r on team.project_private for select to team_app using (team_private.is_member(project_id));
create policy w on team.project_private for all to team_app
  using ((select team_private.my_role()) = 'owner') with check ((select team_private.my_role()) = 'owner');
grant insert, update on team.project_private to team_app;
create policy r on team.project_member for select to team_app using (team_private.is_member(project_id));
create policy w on team.project_member for all to team_app
  using ((select team_private.my_role()) = 'owner') with check ((select team_private.my_role()) = 'owner');
grant insert, delete on team.project_member to team_app;

create policy r on team.task for select to team_app
  using ((assignee_id = (select team_private.me()) and status <> 'cancelled') or team_private.is_member(project_id));
create policy c on team.task for insert to team_app
  with check (created_by = (select team_private.me()) and team_private.is_member(project_id));
create policy u on team.task for update to team_app using (team_private.is_member(project_id)) with check (team_private.is_member(project_id));
grant insert on team.task to team_app;
grant update (title, body, status, assignee_id, contact_id, due_on) on team.task to team_app;
create policy r on team.task_step for select to team_app using (team_private.can_see_task(task_id));
create policy w on team.task_step for all to team_app
  using (exists (select 1 from team.task t where t.id = task_id and team_private.is_member(t.project_id)))
  with check (exists (select 1 from team.task t where t.id = task_id and team_private.is_member(t.project_id)));
grant insert, delete, update (title, note, position) on team.task_step to team_app;
-- A subcontractor reads the thread through task_thread(), which hides who else wrote.
create policy r on team.task_message for select to team_app
  using ((select team_private.my_role()) in ('owner', 'staff') and team_private.can_see_task(task_id));
create policy own on team.task_seen for all to team_app using (person_id = (select team_private.me()))
  with check (person_id = (select team_private.me()) and team_private.can_see_task(task_id));
grant insert, update on team.task_seen to team_app;
create policy r on team.file for select to team_app
  using (hidden_at is null and status = 'ready' and team_private.can_use(project_id, task_id));
create policy r on team.timesheet for select to team_app
  using (person_id = (select team_private.me()) or (select team_private.my_role()) = 'owner');
create policy r on team.time_entry for select to team_app
  using (exists (select 1 from team.timesheet s where s.id = timesheet_id));  -- follows the timesheet's own rule
create policy r on team.lead_assignment for select to team_app
  using ((select team_private.my_role()) = 'staff' and person_id = (select team_private.me()));
create policy w on team.lead_assignment for all to team_app
  using ((select team_private.my_role()) = 'owner') with check ((select team_private.my_role()) = 'owner');
grant insert, update, delete on team.lead_assignment to team_app;

-- Mail. An owner sees that an inbox exists and its state, never what is in it.
create policy r on team.mailbox for select to team_app using ((select team_private.my_role()) = 'owner' or team_private.can_read_mail(id));
create policy r on team.mailbox_access for select to team_app
  using ((select team_private.my_role()) = 'owner' or person_id = (select team_private.me()));
create policy r on team_mail.message for select to team_app using (team_private.can_see_message(id));
create policy r on team_mail.thread for select to team_app using (team_private.can_read_mail(mailbox_id));
create policy r on team_mail.delivery for select to team_app
  using (case when mailbox_id is null then (select team_private.my_role()) = 'owner' and team_private.nobody_has(message_id) else team_private.can_read_mail(mailbox_id) end);
create policy r on team_mail.outbox for select to team_app using (team_private.can_read_mail(mailbox_id));
create policy r on team_mail.attachment for select to team_app
  using ((status = 'ready' and team_private.can_see_message(message_id))
         or exists (select 1 from team_mail.draft d where d.id = draft_id and d.author_id = (select team_private.me())));   -- an unfinished one too, so it can be taken off
create policy own on team_mail.seen for all to team_app using (person_id = (select team_private.me()))
  with check (person_id = (select team_private.me()) and team_private.can_see_message(message_id));
grant insert, delete on team_mail.seen to team_app;
create policy w on team_mail.blocked_sender for all to team_app using (team_private.can_read_mail(mailbox_id))
  with check (team_private.can_read_mail(mailbox_id) and blocked_by = (select team_private.me()));
grant insert, delete on team_mail.blocked_sender to team_app;
create policy own on team_mail.draft for all to team_app
  using (author_id = (select team_private.me()) and team_private.can_read_mail(mailbox_id))
  with check (author_id = (select team_private.me()) and team_private.can_send_mail(mailbox_id)
              and (reply_to_id is null or team_private.can_see_message(reply_to_id)));
grant insert, delete, update (mailbox_id, reply_to_id, to_addresses, cc_addresses, bcc_addresses, subject, body_text, last_save) on team_mail.draft to team_app;
