-- When the only owner cannot sign in (their login got another email, or the authenticator is lost):
-- psql ... -v email='personal@...' -v hash='<hex token hash>' --single-transaction -f recover_owner.sql
-- It makes a new invite link for the same person. They join again with a code to the same address and set up a new authenticator; the lost one stops working. Nothing they own changes.
delete from auth.mfa_factors f using team.person p join team.person_private x on x.person_id = p.id
  where x.personal_email = lower(btrim(:'email')) and p.role = 'owner' and p.status = 'active'
    and f.user_id in (select u.id from auth.users u where u.id = p.user_id or lower(u.email) = x.personal_email);
update team.invite i set token_hash = decode(:'hash', 'hex'), accepted_at = null, cancelled_at = null, expires_at = now() + interval '1 day'
  from team.person p join team.person_private x on x.person_id = p.id
  where i.person_id = p.id and x.personal_email = lower(btrim(:'email')) and p.role = 'owner' and p.status = 'active' returning i.person_id;
