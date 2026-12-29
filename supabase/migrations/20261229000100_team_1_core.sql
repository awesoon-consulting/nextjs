create schema team;
create schema team_mail;
create schema team_private;
revoke all on schema team, team_mail, team_private from public, anon, authenticated, service_role;
-- team_app: a signed-in person's request. team_worker: sign-in, inbound mail, sending, upload checks.
-- Neither can skip row security, and neither can log in until a password is set outside this file.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'team_app') then create role team_app login noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'team_worker') then create role team_worker login noinherit; end if;
  if exists (select 1 from pg_roles where rolname in ('team_app', 'team_worker') and (rolsuper or rolbypassrls)) then
    raise exception 'team logins must not skip row security';
  end if;
end $$;
grant usage on schema team, team_mail, team_private to team_app;
grant usage on schema team_private to team_worker;    -- functions only, no table at all

create table team_private.migration (version text primary key, sha256 text not null, applied_at timestamptz not null default now());

create table team.setting (
  only_row boolean primary key default true check (only_row),
  dashboard_paused boolean not null default false,    -- refuses everyone but owners
  mail_paused boolean not null default false,         -- the stop switch
  daily_limit integer not null default 300 check (daily_limit between 0 and 2000),
  person_daily_limit integer not null default 100,
  person_hourly_limit integer not null default 20,
  new_person_daily_limit integer not null default 30, -- first 7 days
  message_recipient_limit integer not null default 25,
  notice_daily_limit integer not null default 200,    -- W and O emails; security emails are never capped here
  monthly_stop integer not null default 42500,        -- 85% of Resend's 50,000: team mail out, mail in and notices
  hourly_flood integer not null default 500,          -- mail in
  gap_checked_at timestamptz,                         -- the last time we compared Resend's list with ours
  auto_stops text[] not null default '{}',            -- which automatic stops already happened
  mail_keep_months integer not null default 36        -- default, the founder may change it
);
insert into team.setting default values;

create table team.person (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  full_name text not null check (length(btrim(full_name)) between 1 and 120),
  job_title text,
  role text not null check (role in ('owner', 'staff', 'subcontractor')),
  status text not null default 'invited' check (status in ('invited', 'active', 'paused', 'removed')),
  language text not null default 'en' check (language in ('en', 'fr', 'es')),
  time_zone text not null default 'America/Vancouver',
  created_at timestamptz not null default now(),
  joined_at timestamptz, removed_at timestamptz,
  check ((status = 'removed') = (removed_at is not null))
);
create table team.person_private (                    -- apart, so the directory cannot show it
  person_id uuid primary key references team.person (id),
  personal_email text not null check (personal_email = lower(btrim(personal_email)) and length(personal_email) <= 254
    and personal_email not like '%@awesoontechnologies.com')
);
create index person_private_email_idx on team.person_private (personal_email);

create table team.session (                           -- made only after an emailed code
  id uuid primary key,                                -- the token's session_id
  person_id uuid not null references team.person (id),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  device_hash bytea,
  ended_at timestamptz
);
create index session_person_idx on team.session (person_id) where ended_at is null;

create table team_private.rate_limit (
  key text not null, window_start timestamptz not null, hits integer not null default 0,
  primary key (key, window_start)
);
create table team_private.reserved_name (name text primary key);
insert into team_private.reserved_name select unnest(string_to_array(
  'admin administrator postmaster abuse hostmaster webmaster security root noreply no-reply mailer-daemon support privacy legal billing accounts sales info hello careers games leads waitlist ray ray.rasouli', ' '));

create table team.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor_id uuid,                                      -- null means a system job
  action text not null, entity text not null, entity_id text not null,
  detail jsonb not null default '{}'                  -- ids, states, dates and amounts; never names, addresses or text people wrote
);
create index audit_log_entity_idx on team.audit_log (entity, entity_id);

create function team_private.claim(p text) returns text language sql stable set search_path = '' as $$
  select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> p
$$;

-- The one gate. Null means no access anywhere.
create function team_private.me() returns uuid
language sql stable security definer set search_path = '' as $$
  select p.id
  from team.person p
  join team.session s on s.id = team_private.claim('session_id')::uuid and s.person_id = p.id
  join auth.sessions a on a.id = s.id and a.user_id = p.user_id
  cross join team.setting c
  where p.user_id = team_private.claim('sub')::uuid
    and p.status = 'active'
    and coalesce(team_private.claim('is_anonymous'), 'false') = 'false'
    and (p.role <> 'owner' or team_private.claim('aal') = 'aal2')
    and (p.role = 'owner' or not c.dashboard_paused)
    and s.ended_at is null
    and s.created_at > now() - interval '30 days'
    and s.last_seen_at > now() - interval '7 days'
$$;
create function team_private.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from team.person where id = team_private.me()
$$;
create function team_private.refuse(p text) returns void language plpgsql set search_path = '' as $$
begin raise exception '%', p using errcode = '42501'; end $$;

-- Every change to people or inbox access runs one at a time. Lock first, then check, so a demoted owner who was waiting is refused.
create function team_private.as_owner() returns uuid
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('team.people'));
  if team_private.my_role() is distinct from 'owner' then perform team_private.refuse('owner only'); end if;
  return team_private.me();
end $$;

create function team.session_state() returns text     -- which screen to show
language sql stable security definer set search_path = '' as $$
  select case
    when team_private.me() is not null then 'ready'
    when p.status = 'paused' or (p.status = 'active' and c.dashboard_paused and p.role <> 'owner') then 'paused'
    when p.status = 'active' and p.role = 'owner' and s.id is not null and s.ended_at is null
         and coalesce(team_private.claim('aal'), 'aal1') <> 'aal2' then 'second_step'
    else 'no_access' end
  from team.setting c
  left join team.person p on p.user_id = team_private.claim('sub')::uuid
  left join team.session s on s.id = team_private.claim('session_id')::uuid and s.person_id = p.id
$$;
create function team.touch_session() returns void
language sql security definer set search_path = '' as $$
  update team.session set last_seen_at = now()
  where id = team_private.claim('session_id')::uuid and person_id = team_private.me() and last_seen_at < now() - interval '5 minutes'
$$;
