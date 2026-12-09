-- Copied unchanged from the memap web repo so this database can be rebuilt from this repo. Already applied in production.
-- Forward-only. The list lives in its own schema that the REST API does not expose;
-- the server reaches it only through the two functions below.
create schema if not exists tapbody;
revoke all on schema tapbody from public, anon, authenticated;

create table tapbody.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique
    check (length(email) <= 254 and email = normalize(lower(btrim(email)), NFC)),
  source text check (source ~ '^[a-z0-9][a-z0-9._-]{0,99}$'),
  locale text check (locale ~ '^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?$'),
  created_at timestamptz not null default now(),
  confirm_token uuid not null unique default gen_random_uuid(),
  confirm_sent_at timestamptz,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz
);

-- Append-only record of every consent given or withdrawn.
create table tapbody.waitlist_events (
  id bigint generated always as identity primary key,
  waitlist_id uuid not null references tapbody.waitlist (id) on delete cascade,
  kind text not null check (kind in ('signup', 'confirm', 'unsubscribe')),
  consent_version text,
  source text,
  at timestamptz not null default now()
);
create index waitlist_events_waitlist_id_idx on tapbody.waitlist_events (waitlist_id);

alter table tapbody.waitlist enable row level security;
alter table tapbody.waitlist_events enable row level security;
revoke all on all tables in schema tapbody from public, anon, authenticated;

create function public.tapbody_waitlist_signup(
  p_email text, p_source text, p_locale text, p_consent_version text
) returns table (waitlist_id uuid, created boolean, send_confirm boolean, confirm_token uuid)
language plpgsql security definer set search_path = ''
as $$
declare
  r tapbody.waitlist;
  v_email text := normalize(lower(btrim(p_email)), NFC);
  v_created boolean := false;
  v_send boolean := false;
begin
  insert into tapbody.waitlist (email, source, locale)
  values (v_email, p_source, p_locale)
  on conflict (email) do nothing
  returning * into r;

  if found then
    v_created := true;
  else
    select * into r from tapbody.waitlist w where w.email = v_email;
  end if;

  insert into tapbody.waitlist_events (waitlist_id, kind, consent_version, source)
  values (r.id, 'signup', p_consent_version, p_source);

  -- One confirmation email per address per day, so the form cannot be used to flood an inbox.
  if (r.confirmed_at is null or r.unsubscribed_at is not null)
     and (r.confirm_sent_at is null or r.confirm_sent_at < now() - interval '24 hours') then
    update tapbody.waitlist w set confirm_sent_at = now() where w.id = r.id;
    v_send := true;
  end if;

  return query select r.id, v_created, v_send, r.confirm_token;
end;
$$;

create function public.tapbody_waitlist_confirm(p_token uuid)
returns table (waitlist_id uuid, newly_confirmed boolean)
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  update tapbody.waitlist w
     set confirmed_at = now(), unsubscribed_at = null
   where w.confirm_token = p_token
     and (w.confirmed_at is null or w.unsubscribed_at is not null)
  returning w.id into v_id;

  if found then
    insert into tapbody.waitlist_events (waitlist_id, kind) values (v_id, 'confirm');
    return query select v_id, true;
  else
    return query select w.id, false from tapbody.waitlist w where w.confirm_token = p_token;
  end if;
end;
$$;

revoke all on function public.tapbody_waitlist_signup(text, text, text, text) from public, anon, authenticated;
revoke all on function public.tapbody_waitlist_confirm(uuid) from public, anon, authenticated;
grant execute on function public.tapbody_waitlist_signup(text, text, text, text) to service_role;
grant execute on function public.tapbody_waitlist_confirm(uuid) to service_role;
