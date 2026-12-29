create function team_private.log(p_action text, p_entity text, p_id text, p_detail jsonb default '{}') returns void
language sql security definer set search_path = '' as $$
  insert into team.audit_log (actor_id, action, entity, entity_id, detail)
  values ((select id from team.person where user_id = team_private.claim('sub')::uuid), p_action, p_entity, p_id, p_detail)
$$;
-- Arguments: the key column, then the columns whose values are safe to record.
create function team_private.audit_row() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_old jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  v_new jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  v_detail jsonb := '{}'; k text;
begin
  foreach k in array tg_argv[1:] loop
    if (v_old -> k) is distinct from (v_new -> k) then
      v_detail := v_detail || jsonb_build_object(k, jsonb_build_array(v_old -> k, v_new -> k));
    end if;
  end loop;
  -- A background check that only notes its own time is not a change anyone made.
  if tg_op = 'UPDATE' and tg_table_name = 'setting' and v_detail = '{}' then return null; end if;
  perform team_private.log(lower(tg_op), tg_table_name, coalesce(v_new, v_old) ->> tg_argv[0], v_detail);
  return null;
end $$;
do $$ declare r record; begin
  for r in select * from (values
    ('team.person', 'id,role,status,user_id'), ('team.setting', 'only_row,dashboard_paused,mail_paused,daily_limit,auto_stops,mail_keep_months'),
    ('team.project', 'id,status,due_on'), ('team.project_private', 'project_id,budget_cents'), ('team.project_member', 'project_id,person_id'),
    ('team.task', 'id,assignee_id,contact_id,status,due_on'), ('team.file', 'id,status,hidden_at'),
    ('team.timesheet', 'id,person_id,week_start,status,version,decided_by'),
    ('team.time_entry', 'timesheet_id,project_id,task_id,work_date,minutes'),
    ('team.lead_assignment', 'lead_id,person_id'), ('team.mailbox', 'id,status,holder_id'),
    ('team.mailbox_access', 'mailbox_id,person_id,can_send,why'), ('team.invite', 'person_id,sent_count,accepted_at,cancelled_at')) v(t, a) loop
    execute format('create trigger audit after insert or update or delete on %s for each row execute function team_private.audit_row(%s)',
      r.t, (select string_agg(quote_literal(x), ',') from unnest(string_to_array(r.a, ',')) x));
  end loop;
end $$;
create function team_private.no_change() returns trigger language plpgsql set search_path = '' as $$
begin raise exception 'the activity log is append only' using errcode = '42501'; end $$;
create trigger append_only before update or delete on team.audit_log for each row execute function team_private.no_change();
create trigger no_truncate before truncate on team.audit_log for each statement execute function team_private.no_change();

create function team_private.keep_an_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'owner' and old.status = 'active' and old.user_id is not null
     and (tg_op = 'DELETE' or new.role <> 'owner' or new.status <> 'active' or new.user_id is null) then
    perform pg_advisory_xact_lock(hashtext('team.people'));
    if not exists (select 1 from team.person where id <> old.id and role = 'owner' and status = 'active' and user_id is not null) then
      raise exception 'there must always be one active owner' using errcode = '23514';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger keep_an_owner before update or delete on team.person for each row execute function team_private.keep_an_owner();

-- A made-up time zone would stop the job that plans everyone's emails.
create function team_private.check_zone() returns trigger language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.time_zone) then raise exception 'no such time zone' using errcode = '22023'; end if;
  return new;
end $$;
create trigger check_zone before insert or update of time_zone on team.person for each row execute function team_private.check_zone();

create function team_private.left_project(p_project uuid, p_person uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from team.person where id = p_person and (status = 'removed' or role = 'staff'
    and not exists (select 1 from team.project_member m where m.project_id = p_project and m.person_id = p_person)))
$$;
create function team_private.check_task() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_role text;
begin
  if tg_op = 'UPDATE' then
    new.version := old.version + 1; new.updated_at := now();
    if old.status in ('done', 'cancelled') and new.status not in ('done', 'cancelled') then   -- opened again: staff who left the project do not come back with it
      if new.assignee_id = old.assignee_id and team_private.left_project(new.project_id, new.assignee_id) then new.assignee_id := null; end if;
      if new.contact_id = old.contact_id and team_private.left_project(new.project_id, new.contact_id) then new.contact_id := team_private.me(); end if;
    end if;
  end if;
  if new.assignee_id is not null and new.status not in ('done', 'cancelled') then
    select role into v_role from team.person where id = new.assignee_id and status in ('invited', 'active', 'paused');
    if v_role is null then raise exception 'this person cannot be given work' using errcode = '22023'; end if;
    if v_role = 'subcontractor' and not exists (select 1 from team.person where id = new.contact_id and status <> 'removed' and role in ('owner', 'staff')) then
      raise exception 'a subcontractor needs a staff contact on the task' using errcode = '22023';
    end if;
  end if;
  return new;
end $$;
create trigger check_task before insert or update on team.task for each row execute function team_private.check_task();
-- Staff who are given work, or are the contact for it, join its project. Without that they could not finish it or log hours.
create function team_private.join_project() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status not in ('done', 'cancelled') and (tg_op = 'INSERT' or new.assignee_id is distinct from old.assignee_id or new.contact_id is distinct from old.contact_id) then
    insert into team.project_member (project_id, person_id)
      select new.project_id, id from team.person where id in (new.assignee_id, new.contact_id) and role = 'staff' and status <> 'removed' on conflict do nothing;
  end if;
  return null;
end $$;
create trigger join_project after insert or update on team.task for each row execute function team_private.join_project();
create function team_private.bump_draft() returns trigger language plpgsql set search_path = '' as $$
begin new.version := old.version + 1; new.updated_at := now(); return new; end $$;
create trigger bump_draft before update on team_mail.draft for each row execute function team_private.bump_draft();
