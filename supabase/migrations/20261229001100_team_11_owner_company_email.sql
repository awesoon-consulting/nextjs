-- The first owner may sign in with a company address. Everyone else still needs a personal one, because a code sent
-- to an inbox that lives in the dashboard can lock its owner out. Before company mail is moved off its own mail host,
-- change any row where company_email is true.
alter table team.person_private add column company_email boolean not null default false;
alter table team.person_private drop constraint person_private_personal_email_check;
alter table team.person_private add constraint person_private_personal_email_check check (
  personal_email = lower(btrim(personal_email)) and length(personal_email) <= 254
  and (company_email or personal_email not like '%@awesoontechnologies.com'));
