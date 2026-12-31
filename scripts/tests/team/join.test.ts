import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { after, before, test } from 'node:test'

// The real migrations in a throwaway Postgres with no network. Without Docker these are skipped, and say so.
const skip = spawnSync('docker', ['image', 'inspect', 'postgres:17']).status === 0 ? false : 'needs Docker and the postgres:17 image'
const NAME = `team-join-test-${process.pid}`
const DIR = 'supabase/migrations/'

const STUB = `
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create schema storage; create schema extensions;
create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz, is_anonymous boolean default false);
create table auth.sessions (id uuid primary key, user_id uuid references auth.users on delete cascade);
create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade);
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint);
create table public.leads (id serial primary key, created_at timestamptz default now(), name text, company text, email text, phone text, industry text, company_size text,
  problems jsonb, timeline text, budget text, message text, ip_hash text, status text default 'new');
`
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const psql = (sql: string) => execFileSync('docker', ['exec', '-i', NAME, 'psql', '-U', 'postgres', '-XqAt', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose'], { input: sql, encoding: 'utf8', stdio: 'pipe' }).trim()

/** Person n is invited with link "link-n" and, once Supabase has accepted a code, has login n and session n. */
const invited = (n: number, more = '') => psql(`
  insert into team.person (id, full_name, role) values ('${uuid(n)}', 'Person ${n}', 'staff');
  insert into team.person_private (person_id, personal_email) values ('${uuid(n)}', 'p${n}@home.com');
  insert into team.invite (person_id, token_hash, invited_by) values ('${uuid(n)}', sha256('link-${n}'), '${uuid(1)}');
  insert into team.mailbox (address, kind, holder_id) values ('p${n}@awesoontechnologies.com', 'personal', '${uuid(n)}');
  insert into auth.users values ('${uuid(n)}', 'p${n}@home.com', now(), false);
  insert into auth.sessions values ('${uuid(n)}', '${uuid(n)}');
  ${more}`)
const askCode = (n: number) => psql(`set role team_worker; select count(*) from team_private.start_code('P${n}@home.com', gen_random_uuid())`)
const signIn = (n: number, session = n) => psql(`set role team_worker; select team_private.start_session('${uuid(n)}', '${uuid(session)}', 'device')`)
const state = (n: number) => psql(`select p.status || ' ' || b.status || ' ' || (i.accepted_at is not null) || ' ' || (select count(*) from team.session s where s.person_id = p.id)
  from team.person p join team.invite i on i.person_id = p.id join team.mailbox b on b.holder_id = p.id where p.id = '${uuid(n)}'`)
const NOT_JOINED = 'invited reserved false 0'

before(() => {
  if (skip) return
  execFileSync('docker', ['run', '-d', '--rm', '--name', NAME, '--network', 'none', '-e', 'POSTGRES_HOST_AUTH_METHOD=trust', 'postgres:17'], { stdio: 'pipe' })
  // The image restarts itself once while it sets up, and only the final server listens on TCP.
  for (let i = 0; spawnSync('docker', ['exec', NAME, 'pg_isready', '-h', '127.0.0.1', '-U', 'postgres']).status !== 0; i++) {
    if (i > 100) throw new Error('postgres did not start')
    execFileSync('sleep', ['0.3'])
  }
  psql(STUB)
  for (const file of readdirSync(DIR).filter((f) => /_team_/.test(f)).sort()) psql(`begin; ${readFileSync(DIR + file, 'utf8')}; commit;`)
  psql(`insert into team.person (id, full_name, role, status) values ('${uuid(1)}', 'Owner', 'owner', 'active')`)
})
after(() => {
  if (!skip) spawnSync('docker', ['rm', '-f', NAME])
})

test('an invited person joins from the sign-in page', { skip }, () => {
  invited(2, `insert into auth.sessions values ('${uuid(902)}', '${uuid(2)}')`)
  assert.equal(askCode(2), '1')
  signIn(2)
  assert.equal(state(2), 'active active true 1')
  assert.equal(psql(`select count(*) from auth.sessions where id = '${uuid(902)}'`), '0', 'anyone already in this login is out')
  assert.throws(() => signIn(2), /42501/, 'a code works once')

  psql(`insert into auth.sessions values ('${uuid(903)}', '${uuid(2)}')`)
  askCode(2)
  signIn(2, 903)
  assert.equal(state(2), 'active active true 2', 'and the next sign-in is an ordinary one')
})

test('a resent invite still joins from the sign-in page', { skip }, () => {
  invited(3, `update team.invite set token_hash = sha256('newer'), sent_count = 2 where person_id = '${uuid(3)}'`)
  askCode(3)
  signIn(3)
  assert.equal(state(3), 'active active true 1')
})

test('no emailed code, no joining', { skip }, () => {
  invited(4)
  assert.throws(() => signIn(4), /42501/)
  psql(`set role team_worker; select team_private.start_code('p4@home.com', gen_random_uuid()); reset role; update team.notice set created_at = now() - interval '11 minutes' where person_id = '${uuid(4)}'`)
  assert.throws(() => signIn(4), /42501/)
  assert.equal(state(4), NOT_JOINED)
})

test('an expired or cancelled invite gets no code and cannot join', { skip }, () => {
  invited(5, `update team.invite set expires_at = now() - interval '1 minute' where person_id = '${uuid(5)}'`)
  invited(6, `update team.invite set cancelled_at = now() where person_id = '${uuid(6)}'`)
  for (const n of [5, 6]) {
    assert.equal(askCode(n), '0')
    assert.throws(() => signIn(n), /22023/)
    assert.equal(state(n), NOT_JOINED)
  }
  invited(7)
  askCode(7)
  psql(`update team.invite set expires_at = now() - interval '1 second' where person_id = '${uuid(7)}'`)
  assert.throws(() => signIn(7), /22023/, 'it ran out between the code and the sign-in')
  assert.equal(state(7), NOT_JOINED)
})

test('a login that is unconfirmed, anonymous or for another email cannot take an invite', { skip }, () => {
  invited(8, `update auth.users set email_confirmed_at = null where id = '${uuid(8)}'`)
  invited(9, `update auth.users set is_anonymous = true where id = '${uuid(9)}'`)
  invited(10, `update auth.users set email = 'someone@else.com' where id = '${uuid(10)}'`)
  for (const n of [8, 9, 10]) {
    askCode(n)
    assert.throws(() => signIn(n), /42501/)
    assert.equal(state(n), NOT_JOINED)
  }
})
