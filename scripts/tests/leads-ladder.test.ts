import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cronAuthorized, runTick } from '../../src/lib/leads/cron'
import { ladderStep, type LadderLead } from '../../src/lib/leads/ladder'
import { GROUPED_EVERY_MS, LEAD_DAILY_CAP } from '../../src/lib/leads/quota'
import { isQuietHours, nextMorning, vancouverTime } from '../../src/lib/leads/time'
import { parseLead } from '../../src/lib/leads/validate'
import { goodLead, makeDeps } from './leads-fakes'

const at = (day: string, hh: number, mm = 0) => vancouverTime(day, hh, mm)
const lead = (createdAt: Date, patch: Partial<LadderLead> = {}): LadderLead => ({
  createdAt,
  status: 'new',
  snoozedUntil: null,
  reminderSentAt: null,
  dueTodaySentAt: null,
  ...patch,
})

const alertsOnly = <T extends { subject: string }>(sent: T[]) => sent.filter((m) => !m.subject.startsWith('Daily leads digest'))

function seed(store: ReturnType<typeof makeDeps>['store'], createdAt: Date, email = 'jane@acme.test') {
  const parsed = parseLead({ ...goodLead, email }, createdAt)
  if (parsed.kind !== 'ok') throw new Error('bad seed')
  return store.add(parsed.lead, createdAt)
}

test('LADDER: Vancouver wall time converts across standard and daylight time', () => {
  assert.equal(at('2026-12-10', 7, 30).toISOString(), '2026-12-10T15:30:00.000Z')
  assert.equal(at('2026-07-10', 7, 30).toISOString(), '2026-07-10T14:30:00.000Z')
  assert.equal(nextMorning(at('2026-03-07', 22)).toISOString(), '2026-03-08T14:30:00.000Z')
  assert.equal(isQuietHours(at('2026-12-10', 20, 59)), false)
  assert.equal(isQuietHours(at('2026-12-10', 21, 0)), true)
  assert.equal(isQuietHours(at('2026-12-10', 6, 59)), true)
  assert.equal(isQuietHours(at('2026-12-10', 7, 0)), false)
})

test('LADDER: a daytime lead gets the hour 4 reminder, then "due today" the next morning, then nothing', () => {
  const l = lead(at('2026-12-09', 10))
  assert.equal(ladderStep(l, at('2026-12-09', 13, 59)), null)
  assert.equal(ladderStep(l, at('2026-12-09', 14)), 'reminder')
  const reminded = { ...l, reminderSentAt: at('2026-12-09', 14) }
  assert.equal(ladderStep(reminded, at('2026-12-09', 18)), null)
  assert.equal(ladderStep(reminded, at('2026-12-10', 7, 15)), null)
  assert.equal(ladderStep(reminded, at('2026-12-10', 7, 30)), 'due_today')
  assert.equal(ladderStep({ ...reminded, dueTodaySentAt: at('2026-12-10', 7, 30) }, at('2026-12-11', 9)), null)
})

test('LADDER: quiet hours hold reminders; an evening lead goes straight to "due today" at 7:30', () => {
  const evening = lead(at('2026-12-09', 18))
  assert.equal(ladderStep(evening, at('2026-12-09', 22)), null)
  assert.equal(ladderStep(evening, at('2026-12-10', 3)), null)
  assert.equal(ladderStep(evening, at('2026-12-10', 7)), null)
  assert.equal(ladderStep(evening, at('2026-12-10', 7, 30)), 'due_today')
  const night = lead(at('2026-12-10', 2))
  assert.equal(ladderStep(night, at('2026-12-10', 6, 45)), null)
  assert.equal(ladderStep(night, at('2026-12-10', 7)), 'reminder')
})

test('LADDER: called, booked and not a fit stop the ladder', () => {
  for (const status of ['called', 'booked', 'not_fit']) assert.equal(ladderStep(lead(at('2026-12-09', 10), { status }), at('2026-12-09', 15)), null)
})

test('LADDER: snooze holds everything until it ends, then sends one "due today"', () => {
  const snoozed = lead(at('2026-12-09', 10), { reminderSentAt: null, snoozedUntil: at('2026-12-10', 7, 30) })
  assert.equal(ladderStep(snoozed, at('2026-12-09', 15)), null)
  assert.equal(ladderStep(snoozed, at('2026-12-10', 7, 15)), null)
  assert.equal(ladderStep(snoozed, at('2026-12-10', 7, 30)), 'due_today')
  assert.equal(ladderStep({ ...snoozed, dueTodaySentAt: at('2026-12-10', 7, 30) }, at('2026-12-10', 12)), null)
})

test('LADDER: the cron sends the reminder once and "due today" once', async () => {
  const { deps, store, sent, setNow } = makeDeps(at('2026-12-09', 10))
  const l = seed(store, at('2026-12-09', 10))
  l.follow.alertSentAt = at('2026-12-09', 10)
  setNow(at('2026-12-09', 14, 15))
  await runTick(deps)
  setNow(at('2026-12-09', 14, 30))
  await runTick(deps)
  assert.deepEqual(alertsOnly(sent).map((m) => m.subject), ['Reminder: call Jane Smith, Acme Manufacturing'])
  setNow(at('2026-12-10', 7, 30))
  await runTick(deps)
  setNow(at('2026-12-10', 7, 45))
  await runTick(deps)
  assert.deepEqual(alertsOnly(sent).map((m) => m.subject), ['Reminder: call Jane Smith, Acme Manufacturing', 'Due today: Jane Smith, Acme Manufacturing'])
  assert.ok(sent.every((m) => m.to[0] === 'ray@alerts.test'))
})

test('DIGEST: sent once a day at 7:30 Vancouver, even when there is nothing to report', async () => {
  const { deps, sent, setNow } = makeDeps(at('2026-12-10', 7, 15))
  await runTick(deps)
  assert.equal(sent.length, 0)
  setNow(at('2026-12-10', 7, 30))
  const report = await runTick(deps)
  assert.equal(report.digest, 'sent')
  setNow(at('2026-12-10', 7, 45))
  await runTick(deps)
  setNow(at('2026-12-10', 18))
  await runTick(deps)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].subject, 'Daily leads digest: 0 waiting')
  assert.match(sent[0].text, /Nobody is waiting\./)
  assert.match(sent[0].text, /All runs OK\./)
  assert.match(sent[0].text, /Turn the away line on: https:\/\/site\.test\/api\/leads\/action\?t=/)
  assert.equal(sent[0].key, 'lead-digest-2026-12-10')
  setNow(at('2026-12-11', 7, 30))
  await runTick(deps)
  assert.equal(sent.length, 2)
})

test('DIGEST: a failed digest is retried on the next run the same day', async () => {
  let up = false
  const { deps, sent, setNow } = makeDeps(at('2026-12-10', 7, 30), { ok: () => up })
  assert.equal((await runTick(deps)).digest, 'failed')
  up = true
  setNow(at('2026-12-10', 7, 45))
  assert.equal((await runTick(deps)).digest, 'sent')
  assert.equal(sent.length, 1)
})

test('DIGEST: lists uncalled leads with buttons, booked calls, waitlists, problems, ingest failures and stuck runs', async () => {
  const { deps, store, sent, setNow } = makeDeps(at('2026-12-09', 9))
  const waiting = seed(store, at('2026-12-09', 9))
  waiting.follow.alertSentAt = at('2026-12-09', 9)
  waiting.follow.dueTodaySentAt = at('2026-12-09', 9)
  waiting.follow.snoozeCount = 2
  const booked = seed(store, at('2026-12-09', 9), 'b@acme.test')
  booked.status = 'booked'
  booked.follow.statusChangedAt = at('2026-12-09', 12)
  store.stuck = ['uk-find-a-tender']
  store.digest = {
    events: [
      { kind: 'waitlist_confirm', ok: false, count: 2 },
      { kind: 'rate_limited', ok: false, count: 5 },
      { kind: 'alert', ok: true, count: 1 },
    ],
    waitlists: [{ name: 'ownvane', signups: 3, confirmed: 1 }],
    ingestFailed: [{ source: 'uk-find-a-tender', error: 'Marked failed: still running after 1 hour.', startedAt: at('2026-12-09', 6) }],
    ingestRepeat: ['ons-ashe'],
  }
  setNow(at('2026-12-10', 7, 30))
  const report = await runTick(deps)
  assert.deepEqual(report.stuck, ['uk-find-a-tender'])
  const digest = sent.find((m) => m.subject.startsWith('Daily'))!
  for (const part of [
    'Jane Smith, Acme Manufacturing: 23 h old, snoozed 2x',
    'Calls booked',
    'ownvane: 3 signups, 1 confirmed',
    '2 x waitlist confirm failed',
    '5 x rate limited',
    'uk-find-a-tender failed',
    'Marked failed: still running after 1 hour.',
    'ons-ashe: failed twice in a row',
    'I called them: https://site.test/api/leads/action?t=',
  ]) {
    assert.ok(digest.text.includes(part), part)
  }
  assert.doesNotMatch(digest.text, /1 x alert/)
})

test('H2: the sweep retries alerts that failed and stops once one is sent', async () => {
  let up = false
  const { deps, store, sent, setNow } = makeDeps(at('2026-12-09', 10), { ok: () => up })
  seed(store, at('2026-12-09', 10))
  setNow(at('2026-12-09', 10, 15))
  let report = await runTick(deps)
  assert.equal(report.alerts.failed, 1)
  up = true
  setNow(at('2026-12-09', 10, 30))
  report = await runTick(deps)
  assert.equal(report.alerts.sent, 1)
  setNow(at('2026-12-09', 10, 45))
  report = await runTick(deps)
  assert.equal(report.alerts.sent, 0)
  assert.deepEqual(alertsOnly(sent).map((m) => m.key), ['lead-alert-1'])
  assert.equal(store.leads[0].follow.alertAttempts, 2)
})

test('QUOTA: held leads go out together in one grouped alert, at most once an hour', async () => {
  const { deps, store, sent, setNow } = makeDeps(at('2026-12-09', 10))
  for (let i = 0; i < LEAD_DAILY_CAP; i++) await store.logEvent({ kind: 'alert', ok: true })
  const a = seed(store, at('2026-12-09', 10), 'a@acme.test')
  const b = seed(store, at('2026-12-09', 10), 'b@acme.test')
  a.follow.alertHeld = true
  b.follow.alertHeld = true
  setNow(at('2026-12-09', 10, 15))
  const report = await runTick(deps)
  assert.equal(report.grouped, 2)
  const grouped = () => alertsOnly(sent)
  assert.equal(grouped().length, 1)
  assert.equal(grouped()[0].subject, '2 more leads waiting')
  assert.match(grouped()[0].text, /a@acme\.test[\s\S]*b@acme\.test/)
  const c = seed(store, at('2026-12-09', 10, 20), 'c@acme.test')
  c.follow.alertHeld = true
  setNow(new Date(at('2026-12-09', 10, 15).getTime() + GROUPED_EVERY_MS - 60_000))
  await runTick(deps)
  assert.equal(grouped().length, 1)
  setNow(new Date(at('2026-12-09', 10, 15).getTime() + GROUPED_EVERY_MS))
  await runTick(deps)
  assert.equal(grouped().length, 2)
  assert.equal(grouped()[1].subject, '1 more lead waiting')
})

test('QUOTA: reminders pause at the daily cap and the lead stays in the digest', async () => {
  const { deps, store, sent, setNow } = makeDeps(at('2026-12-09', 10))
  const l = seed(store, at('2026-12-09', 10))
  l.follow.alertSentAt = at('2026-12-09', 10)
  for (let i = 0; i < LEAD_DAILY_CAP; i++) await store.logEvent({ kind: 'reminder', ok: true })
  setNow(at('2026-12-09', 14, 15))
  await runTick(deps)
  assert.equal(alertsOnly(sent).length, 0)
  assert.equal(store.leads[0].follow.reminderSentAt, null)
})

test('DIGEST: newest leads and any lead without an alert always make the digest, with a count of the rest', async () => {
  const { deps, store, sent, setNow } = makeDeps(at('2026-12-01', 9))
  for (let i = 0; i < 60; i++) {
    const l = seed(store, at('2026-12-01', 9), `spam${i}@acme.test`)
    l.follow.alertSentAt = at('2026-12-01', 9)
    l.follow.dueTodaySentAt = at('2026-12-01', 9)
  }
  const real = seed(store, at('2026-12-09', 23), 'real@buyer.test')
  real.follow.alertHeld = true
  real.follow.groupedAt = at('2026-12-09', 23)
  setNow(at('2026-12-10', 7, 30))
  await runTick(deps)
  const digest = sent.find((m) => m.subject.startsWith('Daily'))!
  assert.equal(digest.subject, 'Daily leads digest: 61 waiting')
  assert.match(digest.text, /real@buyer\.test/)
  assert.match(digest.text, /alert not sent yet/)
  assert.match(digest.text, /11 older ones not shown here/)
  assert.doesNotMatch(digest.text, /Inventory counts never match/, 'the digest repeats contact details only')
})

test('H2: a Resend 409 while the first request is still in progress stays unalerted and the sweep retries', async () => {
  let reply = () => Response.json({ name: 'concurrent_idempotent_requests' }, { status: 409 })
  const { deps, store, setNow } = makeDeps(at('2026-12-09', 10))
  deps.fetch = (async () => reply()) as unknown as typeof fetch
  seed(store, at('2026-12-09', 10))
  setNow(at('2026-12-09', 10, 15))
  let report = await runTick(deps)
  assert.equal(report.alerts.failed, 1)
  assert.equal(store.leads[0].follow.alertSentAt, null)
  assert.match(store.events.find((e) => e.kind === 'alert')!.detail!, /concurrent_idempotent_requests/)
  reply = () => Response.json({ id: 'email_1' })
  setNow(at('2026-12-09', 10, 30))
  report = await runTick(deps)
  assert.equal(report.alerts.sent, 1)
  assert.ok(store.leads[0].follow.alertSentAt)
})

test('H2: a Resend 409 for a key whose earlier request completed means the alert went out, so the lead is marked sent', async () => {
  let status = 500
  const { deps, store, setNow } = makeDeps(at('2026-12-09', 10))
  deps.fetch = (async () => (status === 409 ? Response.json({ name: 'invalid_idempotent_request' }, { status }) : new Response('{}', { status }))) as unknown as typeof fetch
  seed(store, at('2026-12-09', 10))
  setNow(at('2026-12-09', 10, 15))
  await runTick(deps)
  assert.equal(store.leads[0].follow.alertSentAt, null)
  status = 409
  setNow(at('2026-12-09', 10, 30))
  const report = await runTick(deps)
  assert.equal(report.alerts.sent, 1)
  assert.ok(store.leads[0].follow.alertSentAt)
})

test('CRON: two overlapping runs never both send; the second is skipped', async () => {
  const { deps, store, sent, setNow } = makeDeps(at('2026-12-09', 10))
  seed(store, at('2026-12-09', 10))
  setNow(at('2026-12-09', 10, 15))
  const [a, b] = await Promise.all([runTick(deps), runTick(deps)])
  assert.deepEqual([a.skipped, b.skipped].sort(), [false, true])
  assert.equal(alertsOnly(sent).length, 1)
  const later = await runTick(deps)
  assert.equal(later.skipped, false)
})

test('CRON: the cron route needs the exact CRON_SECRET bearer', () => {
  const req = (auth?: string) => new Request('https://site.test/api/cron/leads', { headers: auth ? { authorization: auth } : {} })
  assert.equal(cronAuthorized(req(), 'secret'), false)
  assert.equal(cronAuthorized(req('Bearer secret'), undefined), false)
  assert.equal(cronAuthorized(req('Bearer wrong!'), 'secret'), false)
  assert.equal(cronAuthorized(req('Bearer secret'), 'secret'), true)
})

test('CRON: without an alert address the tick still marks stuck runs and reports the gap', async () => {
  const { deps, store, sent } = makeDeps(at('2026-12-10', 7, 30), { envPatch: { alertTo: null } })
  store.stuck = ['usaspending']
  const report = await runTick(deps)
  assert.deepEqual(report.stuck, ['usaspending'])
  assert.deepEqual(report.errors, ['RESEND_API_KEY or LEAD_ALERT_TO is not set'])
  assert.equal(sent.length, 0)
})
