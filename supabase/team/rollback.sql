-- Only before real use. Refuses once a second person or any mail exists; after that, turn the dashboard off and fix forward.
-- Touches nothing that was here before: every object lives in the three schemas, two logins and two empty buckets.
-- psql ... --single-transaction -v ON_ERROR_STOP=1 -f rollback.sql
do $$ begin
  if (select count(*) from team.person where status <> 'invited') > 1 or exists (select 1 from team.project) or exists (select 1 from team.timesheet) or exists (select 1 from team.file) or exists (select 1 from team_mail.message) or exists (select 1 from team_mail.event) then
    raise exception 'real data exists: turn the dashboard off instead';
  end if;
end $$;
drop schema team_mail, team, team_private cascade;
drop role team_app, team_worker;
-- Then delete the empty buckets team-files and team-mail in the Supabase dashboard. Supabase does not allow deleting them here.
