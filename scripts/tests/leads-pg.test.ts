import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import postgres from 'postgres'
import { createLeadStore } from '../../src/lib/leads/store'

// Runs only against a throwaway local Postgres, for example:
// LEADS_TEST_PG_URL=postgres://postgres@localhost:54329/postgres npx tsx --test scripts/tests/leads-pg.test.ts
const url = process.env.LEADS_TEST_PG_URL
const local = url ? ['localhost', '127.0.0.1'].includes(new URL(url).hostname) : false
const skip = !url ? 'LEADS_TEST_PG_URL is not set' : !local ? 'LEADS_TEST_PG_URL must point at localhost' : false

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/--> statement-breakpoint/g, '')
let a: postgres.Sql
let b: postgres.Sql

before(async () => {
  if (skip) return
  a = postgres(url!, { max: 1, onnotice: () => {} })
  b = postgres(url!, { max: 1, onnotice: () => {} })
  await a.unsafe(`
    drop schema if exists public cascade;
    create schema public;
    do $$ begin
      if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
      if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
    end $$;`)
  await a.unsafe(read('../../drizzle/0000_init.sql'))
  await a.unsafe(read('../../drizzle/0001_leads.sql'))
  await a.unsafe(`grant all on public.leads to anon, authenticated;
    insert into public.leads (submitted_at, name, company, email, industry, company_size, timeline, budget, locale)
    values (now(), 'Existing', 'Co', 'old@co.test', 'other', '10-50', 'asap', 'under-25k', 'en')`)
})

after(async () => {
  if (skip) return
  await a.end()
  await b.end()
})

test('PG: the migration runs twice, backfills the existing lead as alerted and leaves the public roles nothing', { skip }, async () => {
  const migration = read('../../supabase/migrations/20261209000000_lead_alerts.sql')
  await a.unsafe(migration)
  await a.unsafe(migration)
  const [row] = await a`select alert_sent_at is not null as alerted from public.lead_followup where lead_id = 1`
  assert.equal(row.alerted, true)
  const grants = await a`
    select table_name from information_schema.role_table_grants
    where grantee in ('anon', 'authenticated') and table_name like 'lead%'`
  assert.equal(grants.length, 0)
  const rls = await a`select relname from pg_class where relname like 'lead%' and relkind = 'r' and not relrowsecurity`
  assert.deepEqual(rls.map((r) => r.relname), [])
})

test('PG: a double tap on two connections changes the lead once', { skip }, async () => {
  const sa = createLeadStore(a)!
  const sb = createLeadStore(b)!
  const results = await Promise.all([sa.tapStatus('race-1', 1, 'booked', 'booked'), sb.tapStatus('race-1', 1, 'booked', 'booked')])
  assert.deepEqual(results.sort(), ['ok', 'used'])
  assert.equal(await sa.tapStatus('race-2', 1, 'called', 'called'), 'stale')
})

test('PG: two different note links tapped together send the note once', { skip }, async () => {
  const sa = createLeadStore(a)!
  const sb = createLeadStore(b)!
  const results = await Promise.all([sa.tapNote('note-1', 1, 'tried'), sb.tapNote('note-2', 1, 'tried')])
  assert.deepEqual(results.map((r) => r.result).sort(), ['blocked', 'ok'])
})

test('PG: only one cron run holds the lease at a time', { skip }, async () => {
  const sa = createLeadStore(a)!
  const sb = createLeadStore(b)!
  assert.deepEqual((await Promise.all([sa.claimTick(), sb.claimTick()])).sort(), [false, true])
  await sa.releaseTick()
  assert.equal(await sb.claimTick(), true)
  await sb.releaseTick()
})
