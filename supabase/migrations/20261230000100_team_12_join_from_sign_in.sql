-- An invited person who signs in without their link joins, because the link and the code both prove the same address.
-- accept_invite still decides: the invite has to be open and the login confirmed, and a code from the last 10 minutes is used up.
-- Same name and arguments as before, so the grants stay and the site can be deployed before or after this.
create or replace function team_private.start_session(p_user uuid, p_session uuid, p_device bytea) returns void
language plpgsql security definer set search_path = '' as $$
declare v uuid; v_code uuid; v_invite bytea;
begin
  if not exists (select 1 from auth.sessions where id = p_session and user_id = p_user) then perform team_private.refuse('no access'); end if;
  select p.id into v from team.person p join team.person_private x on x.person_id = p.id join auth.users u on lower(u.email) = x.personal_email
    where u.id = p_user and p.status = 'invited';
  if v is not null then
    perform pg_advisory_xact_lock(hashtext('team.people'));   -- a resend changes the link, so wait for it before reading
    select token_hash into v_invite from team.invite where person_id = v;
    perform team_private.accept_invite(v_invite, p_user, p_session, p_device);   -- comes back here once they are active
    return;
  end if;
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
