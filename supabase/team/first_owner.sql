-- Run once, by hand: psql ... -v name='...' -v email='...' -v address='ray' -v hash='<hex token hash>' --single-transaction -f first_owner.sql
-- The first owner then joins through the normal invite link, emailed code and authenticator setup.
select not exists (select 1 from team.person) as empty \gset
\if :empty
insert into team.person (full_name, role) values (:'name', 'owner') returning id as person \gset
insert into team.person_private (person_id, personal_email, company_email)
  values (:'person', lower(btrim(:'email')), lower(btrim(:'email')) like '%@awesoontechnologies.com');
insert into team.mailbox (address, kind, holder_id) values (:'address' || '@awesoontechnologies.com', 'personal', :'person') returning id as box \gset
insert into team.mailbox_access (mailbox_id, person_id, can_send, why) values (:'box', :'person', true, 'holder');
insert into team.invite (person_id, token_hash, invited_by) values (:'person', decode(:'hash', 'hex'), :'person');
select :'person' as person_id;
\else
\echo 'there are people here already; use an invite'
\endif
