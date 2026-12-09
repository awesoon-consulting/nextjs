import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LEAD_DAILY_CAP } from '../../src/lib/leads/quota'
import { handleSubmit, hashIp } from '../../src/lib/leads/submit'
import { verifyToken } from '../../src/lib/leads/token'
import { goodLead, makeDeps, postLead, SECRET } from './leads-fakes'

const NOON = new Date('2026-12-09T20:00:00Z')

function links(text: string) {
  return Object.fromEntries([...text.matchAll(/^(.+?): (https:\/\/site\.test\/api\/leads\/action\?t=\S+)$/gm)].map((m) => [m[1], m[2]]))
}

test('C1: a saved lead emails Ray at once with the full lead and four signed action links', async () => {
  const { deps, store, sent } = makeDeps(NOON)
  const res = await handleSubmit(postLead(goodLead), deps)
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { success: true, saved: true })
  assert.equal(store.leads.length, 1)
  assert.equal(store.leads[0].email, 'jane@acme.test')
  assert.equal(sent.length, 1)
  const mail = sent[0]
  assert.deepEqual(mail.to, ['ray@alerts.test'])
  assert.equal(mail.subject, 'New lead: Jane Smith, Acme Manufacturing')
  assert.equal(mail.key, 'lead-alert-1')
  for (const part of ['Jane Smith', 'Acme Manufacturing', 'jane@acme.test', '+1 604 555 0100', 'Manufacturing', '51–200 employees', 'Running key processes on spreadsheets', 'Inventory counts never match.', 'As soon as possible', '$25,000–$75,000', '/en/contact', 'google']) {
    assert.ok(mail.text.includes(part), part)
  }
  assert.match(mail.html!, /href="tel:\+16045550100"/)
  const found = links(mail.text)
  const expected = { 'I called them': 'called', 'Call booked': 'booked', 'Not a fit': 'not_fit', 'Snooze to 7:30 tomorrow': 'snooze', 'Send my holding note': 'note_holding', 'Send "tried to reach you"': 'note_tried' }
  for (const [labelText, action] of Object.entries(expected)) {
    const url = found[labelText]
    assert.ok(url, labelText)
    const v = verifyToken(SECRET, new URL(url).searchParams.get('t')!, NOON)
    assert.ok(v.ok && v.claims.leadId === 1 && v.claims.action === action, labelText)
  }
  assert.ok(store.leads[0].follow.alertSentAt)
  assert.deepEqual(store.events.map((e) => [e.kind, e.ok]), [['alert', true]])
})

test('C1: without a signing secret the alert still goes, and says the buttons are off', async () => {
  const { deps, sent } = makeDeps(NOON, { envPatch: { secret: null } })
  await handleSubmit(postLead(goodLead), deps)
  assert.equal(sent.length, 1)
  assert.match(sent[0].text, /LEAD_ACTION_SECRET is not set/)
  assert.doesNotMatch(sent[0].text, /api\/leads\/action/)
})

test('C1: public sector and under 10 staff are accepted', async () => {
  const { deps, store, sent } = makeDeps(NOON)
  const res = await handleSubmit(postLead({ ...goodLead, industry: 'public-sector', companySize: 'under-10' }), deps)
  assert.equal(res.status, 200)
  assert.equal(store.leads[0].industry, 'public-sector')
  assert.match(sent[0].text, /Public sector or government/)
  assert.match(sent[0].text, /Under 10 employees/)
})

test('H2: a failed save emails Ray the whole lead as UNSAVED and tells the visitor it reached him', async () => {
  const { deps, store, sent } = makeDeps(NOON)
  store.failSave = true
  const res = await handleSubmit(postLead(goodLead), deps)
  assert.equal(res.status, 202)
  assert.deepEqual(await res.json(), { success: true, saved: false })
  assert.equal(sent.length, 1)
  assert.match(sent[0].subject, /^UNSAVED lead: Jane Smith, Acme Manufacturing$/)
  assert.equal(sent[0].reply_to, 'jane@acme.test')
  for (const part of ['jane@acme.test', '+1 604 555 0100', 'Inventory counts never match.', 'ETIMEDOUT']) assert.ok(sent[0].text.includes(part), part)
  assert.deepEqual(store.events.map((e) => [e.kind, e.ok]), [['unsaved', true]])
})

test('H2: when the save and the email both fail the visitor is told plainly to try again', async () => {
  const { deps, store } = makeDeps(NOON, { ok: false })
  store.failSave = true
  const res = await handleSubmit(postLead(goodLead), deps)
  assert.equal(res.status, 500)
})

test('H2: no database at all still reaches Ray by email', async () => {
  const { deps, sent } = makeDeps(NOON)
  deps.store = null
  const res = await handleSubmit(postLead(goodLead), deps)
  assert.equal(res.status, 202)
  assert.match(sent[0].subject, /^UNSAVED lead/)
})

test('H2: a failed alert keeps the lead, records the attempt, and the visitor still sees success', async () => {
  const { deps, store, sent } = makeDeps(NOON, { ok: false })
  const res = await handleSubmit(postLead(goodLead), deps)
  assert.equal(res.status, 200)
  assert.equal(sent.length, 0)
  assert.equal(store.leads[0].follow.alertSentAt, null)
  assert.equal(store.leads[0].follow.alertAttempts, 1)
  assert.deepEqual(store.events.map((e) => [e.kind, e.ok, e.detail]), [['alert', false, 'resend 500']])
})

test('H5: the honeypot is accepted silently and nothing is saved or sent', async () => {
  const { deps, store, sent } = makeDeps(NOON)
  const res = await handleSubmit(postLead({ ...goodLead, website: 'http://spam.test' }), deps)
  assert.equal(res.status, 200)
  assert.equal(store.leads.length, 0)
  assert.equal(sent.length, 0)
})

test('H5: overlong fields, unknown options and bad emails are refused', async () => {
  const { deps, store } = makeDeps(NOON)
  for (const bad of [
    { name: 'x'.repeat(121) },
    { company: 'x'.repeat(161) },
    { message: 'x'.repeat(2001) },
    { otherProblem: 'x'.repeat(2001) },
    { email: 'not-an-email' },
    { industry: 'casino' },
    { companySize: 'huge' },
    { budget: 'a lot' },
    { timeline: 'whenever' },
    { problems: ['spreadsheets', 'free money'] },
    { problems: [], otherProblem: '' },
    { name: '   ' },
  ]) {
    const res = await handleSubmit(postLead({ ...goodLead, ...bad }), deps)
    assert.equal(res.status, 400, JSON.stringify(bad).slice(0, 60))
  }
  assert.equal(store.leads.length, 0)
})

test('H5: tracking fields are trimmed to their cap instead of failing the lead', async () => {
  const { deps, store } = makeDeps(NOON)
  await handleSubmit(postLead({ ...goodLead, referrer: 'r'.repeat(5000) }), deps)
  assert.equal(store.leads[0].referrer?.length, 300)
})

test('H5: the rate limit lives in the shared store and the 11th request in an hour gets 429', async () => {
  const { deps, store } = makeDeps(NOON)
  for (let i = 0; i < 10; i++) {
    const res = await handleSubmit(postLead({ ...goodLead, email: `p${i}@acme.test` }), deps)
    assert.equal(res.status, 200)
  }
  const res = await handleSubmit(postLead({ ...goodLead, email: 'p11@acme.test' }), deps)
  assert.equal(res.status, 429)
  assert.equal(store.leads.length, 10)
  assert.equal(store.events.filter((e) => e.kind === 'rate_limited').length, 1)
  assert.equal([...store.hits.keys()].length, 1)
  assert.ok(![...store.hits.keys()][0].includes('1.2.3.4'), 'the key holds a hash, not the address')
  const other = await handleSubmit(postLead({ ...goodLead, email: 'q@acme.test' }, '5.6.7.8'), deps)
  assert.equal(other.status, 200)
})

test('H5: if the rate table is down the lead is still saved', async () => {
  const { deps, store } = makeDeps(NOON)
  store.failRate = true
  const res = await handleSubmit(postLead(goodLead), deps)
  assert.equal(res.status, 200)
  assert.equal(store.leads.length, 1)
})

test('H5: a double submit with the same timestamp saves once and alerts once', async () => {
  const { deps, store, sent } = makeDeps(NOON)
  const body = { ...goodLead, submittedAt: NOON.toISOString() }
  await handleSubmit(postLead(body), deps)
  const again = await handleSubmit(postLead(body), deps)
  assert.equal(again.status, 200)
  assert.equal(store.leads.length, 1)
  assert.equal(sent.length, 1)
})

test('QUOTA: past the daily alert cap a lead is saved and held for the grouped alert, never dropped', async () => {
  const { deps, store, sent } = makeDeps(NOON)
  for (let i = 0; i < LEAD_DAILY_CAP; i++) await store.logEvent({ kind: 'alert', ok: true })
  const res = await handleSubmit(postLead(goodLead), deps)
  assert.equal(res.status, 200)
  assert.equal(sent.length, 0)
  assert.equal(store.leads.length, 1)
  assert.equal(store.leads[0].follow.alertHeld, true)
  assert.ok(store.events.some((e) => e.kind === 'lead_held'))
})

test('H5: without a long secret salt the IP is never hashed or stored, so it cannot be brute-forced back', () => {
  assert.equal(hashIp('1.2.3.4', ''), null)
  assert.equal(hashIp('1.2.3.4', 'short'), null)
  assert.match(hashIp('1.2.3.4', 'a-long-enough-salt-value')!, /^[0-9a-f]{64}$/)
})

test('C1: the assistant chat the visitor chose to send is saved with the lead and shown in the alert', async () => {
  const { deps, store, sent } = makeDeps(NOON)
  const brief = { page: 'erp', need: 'Orders typed twice', when: 'This quarter', junk: { nested: true }, 'bad key': 'x', long: 'y'.repeat(900) }
  await handleSubmit(postLead({ ...goodLead, brief }), deps)
  assert.deepEqual(Object.keys(store.leads[0].brief!), ['page', 'need', 'when', 'long'])
  assert.equal(store.leads[0].brief!.long.length, 600)
  assert.match(sent[0].text, /Assistant chat: page: erp\nneed: Orders typed twice/)
})
