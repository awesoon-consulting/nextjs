-- The subcontractor's whole view of a task: outside project name and one first name.
create function team.my_tasks() returns table (id uuid, title text, body text, status text, due_on date, version integer, project_label text, contact_first_name text)
language sql stable security definer set search_path = '' as $$
  select t.id, t.title, t.body, t.status, t.due_on, t.version,
         case when team_private.my_role() = 'subcontractor' then p.outside_name else p.name end, split_part(btrim(c.full_name), ' ', 1)
  from team.task t join team.project p on p.id = t.project_id left join team.person c on c.id = t.contact_id
  where t.assignee_id = team_private.me() and t.status <> 'cancelled'
$$;
create function team.task_thread(p_task uuid) returns table (id uuid, who text, mine boolean, body text, file_id uuid, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select m.id, case when m.author_id = team_private.me() then 'You'
                    when team_private.my_role() in ('owner', 'staff') then a.full_name
                    when m.author_id = t.contact_id then split_part(btrim(a.full_name), ' ', 1) else 'Awesoon' end,
         m.author_id = team_private.me(), m.body, m.file_id, m.created_at
  from team.task_message m join team.task t on t.id = m.task_id join team.person a on a.id = m.author_id
  where m.task_id = p_task and team_private.can_see_task(p_task) order by m.created_at
$$;
create function team.post_task_message(p_task uuid, p_body text, p_file uuid, p_request uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if not team_private.can_see_task(p_task) then perform team_private.refuse('not your task'); end if;
  insert into team.task_message (task_id, author_id, request_id, body, file_id) values (p_task, team_private.me(), p_request, p_body, p_file)
    on conflict (author_id, request_id) do nothing returning id into v;
  return coalesce(v, (select id from team.task_message where author_id = team_private.me() and request_id = p_request));
end $$;
create function team.set_task_status(p_task uuid, p_status text) returns void   -- a subcontractor sends for review, staff finish
language plpgsql security definer set search_path = '' as $$
begin
  if p_status not in ('todo', 'doing', 'review', 'client', 'done')
     or (team_private.my_role() = 'subcontractor' and p_status in ('client', 'done')) then
    raise exception 'bad status' using errcode = '22023';
  end if;
  update team.task set status = p_status where id = p_task and assignee_id = team_private.me() and status not in ('cancelled', 'done');
  if not found then perform team_private.refuse('not your task'); end if;
end $$;
create function team.set_step(p_step uuid, p_done boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update team.task_step set done_at = case when p_done then now() end, done_by = case when p_done then team_private.me() end
  where id = p_step and team_private.can_see_task(task_id);
  if not found then perform team_private.refuse('not your task'); end if;
end $$;

-- p_lines: [{"project","task","date","minutes"}]. Zero minutes removes a line. Saving a submitted week takes it back to draft.
create function team.save_week(p_week date, p_version integer, p_request uuid, p_lines jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare s team.timesheet; l record; v_old integer; v_me uuid := team_private.me();
begin
  if v_me is null then perform team_private.refuse('not signed in'); end if;
  insert into team.timesheet (person_id, week_start) values (v_me, p_week) on conflict do nothing;
  select * into s from team.timesheet where person_id = v_me and week_start = p_week for update;
  if s.last_request_id = p_request then return s.version; end if;
  if s.version is distinct from p_version then raise exception 'changed elsewhere' using errcode = 'TM409'; end if;
  if s.status = 'approved' then perform team_private.refuse('this week is approved'); end if;
  for l in select * from jsonb_to_recordset(p_lines) x(project uuid, task uuid, date date, minutes integer) loop
    if l.date not between p_week and p_week + 6 or l.minutes not between 0 and 1440 then raise exception 'bad day' using errcode = '22023'; end if;
    select minutes into v_old from team.time_entry where timesheet_id = s.id and project_id = l.project and task_id is not distinct from l.task and work_date = l.date;
    continue when coalesce(v_old, 0) = l.minutes;
    if l.minutes = 0 then
      delete from team.time_entry where timesheet_id = s.id and project_id = l.project and task_id is not distinct from l.task and work_date = l.date;
    else
      if v_old is null and not team_private.can_use(l.project, l.task) then perform team_private.refuse('not your work'); end if;
      insert into team.time_entry (timesheet_id, project_id, task_id, work_date, minutes) values (s.id, l.project, l.task, l.date, l.minutes)
      on conflict (timesheet_id, project_id, task_id, work_date) do update set minutes = excluded.minutes;
    end if;
  end loop;
  if exists (select 1 from team.time_entry where timesheet_id = s.id group by work_date having sum(minutes) > 1440) then
    raise exception 'more than 24 hours in a day' using errcode = '22023';
  end if;
  update team.timesheet set version = version + 1, last_request_id = p_request, status = 'draft' where id = s.id;
  return s.version + 1;
end $$;
create function team.submit_week(p_week date, p_version integer, p_request uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare s team.timesheet;
begin
  select * into s from team.timesheet where person_id = team_private.me() and week_start = p_week for update;
  if not found then raise exception 'nothing to send' using errcode = 'P0002'; end if;
  if s.last_request_id = p_request then return s.version; end if;
  if s.version is distinct from p_version then raise exception 'changed elsewhere' using errcode = 'TM409'; end if;
  if s.status not in ('draft', 'questioned') or not exists (select 1 from team.time_entry where timesheet_id = s.id) then
    raise exception 'nothing to send' using errcode = '22023';
  end if;
  update team.timesheet set status = 'submitted', submitted_at = now(), version = version + 1, last_request_id = p_request where id = s.id;
  return s.version + 1;
end $$;
-- The version is the one on the owner's screen, so they can only approve the hours they saw.
create function team.decide_week(p_sheet uuid, p_version integer, p_approve boolean, p_question text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := team_private.as_owner(); s team.timesheet;
begin
  select * into s from team.timesheet where id = p_sheet for update;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  if s.version is distinct from p_version or s.status <> 'submitted' then raise exception 'changed elsewhere' using errcode = 'TM409'; end if;
  if not p_approve and length(btrim(coalesce(p_question, ''))) = 0 then raise exception 'write your question' using errcode = '22023'; end if;
  if not p_approve and exists (select 1 from team.person where id = s.person_id and status = 'removed') then raise exception 'they left and cannot answer' using errcode = '22023'; end if;
  update team.timesheet set status = case when p_approve then 'approved' else 'questioned' end, question = case when p_approve then null else p_question end,
    decided_by = v_me, decided_at = now(), version = version + 1 where id = p_sheet;
end $$;

create function team.start_upload(p_project uuid, p_task uuid, p_name text, p_mime text, p_bytes bigint) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if not team_private.can_use(p_project, p_task) then perform team_private.refuse('not allowed'); end if;
  insert into team.file (project_id, task_id, name, mime, bytes, uploaded_by) values (p_project, p_task, p_name, p_mime, p_bytes, team_private.me()) returning id into v;
  return v;
end $$;
-- Checks and logs. The server signs a link only after this returns.
create function team.open_file(p_file uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from team.file f where f.id = p_file and f.hidden_at is null and f.status = 'ready' and team_private.can_use(f.project_id, f.task_id)) then
    perform team_private.refuse('not allowed');
  end if;
  perform team_private.log('open', 'file', p_file::text);
  return p_file;
end $$;
-- The only door to public.leads, which keeps its revokes. Leaves out the IP hash and browser string.
create function team.visible_leads() returns table (id integer, created_at timestamptz, name text, company text, email text,
  phone text, industry text, company_size text, problems jsonb, timeline text, budget text, message text, status text, assignee_id uuid)
language sql stable security definer set search_path = '' as $$
  select l.id, l.created_at, l.name, l.company, l.email, l.phone, l.industry, l.company_size, l.problems, l.timeline, l.budget, l.message, l.status, a.person_id
  from public.leads l left join team.lead_assignment a on a.lead_id = l.id
  where team_private.my_role() = 'owner' or (team_private.my_role() = 'staff' and a.person_id = team_private.me())
$$;
create function team.give_back_lead(p_lead integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from team.lead_assignment where lead_id = p_lead and person_id = team_private.me();
  if not found then perform team_private.refuse('not your lead'); end if;
end $$;
