-- Copied unchanged from the memap web repo so this database can be rebuilt from this repo. Already applied in production.
-- Forward-only. A separate unsubscribe token, so a stale confirm link can never re-subscribe anyone.
alter table tapbody.waitlist add column unsubscribe_token uuid not null unique default gen_random_uuid();

drop function public.tapbody_waitlist_signup(text, text, text, text);

create function public.tapbody_waitlist_signup(
  p_email text, p_source text, p_locale text, p_consent_version text
) returns table (waitlist_id uuid, created boolean, send_confirm boolean, confirm_token uuid, unsubscribe_token uuid)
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

  if (r.confirmed_at is null or r.unsubscribed_at is not null)
     and (r.confirm_sent_at is null or r.confirm_sent_at < now() - interval '24 hours') then
    update tapbody.waitlist w set confirm_sent_at = now() where w.id = r.id;
    v_send := true;
  end if;

  return query select r.id, v_created, v_send, r.confirm_token, r.unsubscribe_token;
end;
$$;

create function public.tapbody_waitlist_unsubscribe(p_token uuid)
returns table (waitlist_id uuid, newly_unsubscribed boolean)
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  update tapbody.waitlist w
     set unsubscribed_at = now()
   where w.unsubscribe_token = p_token
     and w.unsubscribed_at is null
  returning w.id into v_id;

  if found then
    insert into tapbody.waitlist_events (waitlist_id, kind) values (v_id, 'unsubscribe');
    return query select v_id, true;
  else
    return query select w.id, false from tapbody.waitlist w where w.unsubscribe_token = p_token;
  end if;
end;
$$;

revoke all on function public.tapbody_waitlist_signup(text, text, text, text) from public, anon, authenticated;
revoke all on function public.tapbody_waitlist_unsubscribe(uuid) from public, anon, authenticated;
grant execute on function public.tapbody_waitlist_signup(text, text, text, text) to service_role;
grant execute on function public.tapbody_waitlist_unsubscribe(uuid) to service_role;
