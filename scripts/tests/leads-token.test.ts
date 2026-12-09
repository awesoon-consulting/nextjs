import assert from 'node:assert/strict'
import { test } from 'node:test'
import en from '../../messages/en.json'
import es from '../../messages/es.json'
import fr from '../../messages/fr.json'
import { handleActionPage, handleActionSubmit } from '../../src/lib/leads/actions'
import { awayActive } from '../../src/lib/leads/away'
import { signToken, TOKEN_TTL_MS, verifyToken, type Action } from '../../src/lib/leads/token'
import { parseLead } from '../../src/lib/leads/validate'
import { goodLead, makeDeps, SECRET } from './leads-fakes'

const NOON = new Date('2026-12-09T20:00:00Z')

function setup(locale = 'en') {
  const ctx = makeDeps(NOON)
  const parsed = parseLead({ ...goodLead, locale }, NOON)
  assert.equal(parsed.kind, 'ok')
  if (parsed.kind === 'ok') ctx.store.add(parsed.lead)
  return ctx
}

function url(token: string) {
  return `https://site.test/api/leads/action?t=${token}`
}
function get(token: string) {
  return new Request(url(token))
}
function post(token: string, extra = '') {
  return new Request(url(token), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `t=${encodeURIComponent(token)}${extra}`,
  })
}

test('TOK: a signed token round-trips and carries lead, action, expiry and a nonce', () => {
  const t = signToken(SECRET, 7, 'called', NOON)
  const v = verifyToken(SECRET, t, NOON)
  assert.ok(v.ok)
  if (v.ok) {
    assert.equal(v.claims.leadId, 7)
    assert.equal(v.claims.action, 'called')
    assert.equal(v.claims.exp, Math.floor((NOON.getTime() + TOKEN_TTL_MS) / 1000))
    assert.ok(v.claims.nonce.length >= 16)
  }
  assert.notEqual(signToken(SECRET, 7, 'called', NOON), t, 'every link gets its own nonce')
})

test('TOK: tampered, foreign, malformed and mismatched tokens are refused', () => {
  const t = signToken(SECRET, 7, 'called', NOON)
  const [payload, sig] = t.split('.')
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(payload, 'base64url').toString()), l: 8 })).toString('base64url')
  assert.deepEqual(verifyToken(SECRET, `${forged}.${sig}`, NOON), { ok: false, reason: 'invalid' })
  assert.deepEqual(verifyToken('o'.repeat(40), t, NOON), { ok: false, reason: 'invalid' })
  assert.deepEqual(verifyToken(SECRET, `${t}.x`, NOON), { ok: false, reason: 'invalid' })
  assert.deepEqual(verifyToken(SECRET, 'nonsense', NOON), { ok: false, reason: 'invalid' })
  assert.deepEqual(verifyToken(SECRET, signToken(SECRET, null, 'called', NOON), NOON), { ok: false, reason: 'invalid' })
  assert.deepEqual(verifyToken(SECRET, signToken(SECRET, 3, 'away_on', NOON), NOON), { ok: false, reason: 'invalid' })
})

test('TOK: a token expires after 14 days', () => {
  const t = signToken(SECRET, 7, 'called', NOON)
  assert.ok(verifyToken(SECRET, t, new Date(NOON.getTime() + TOKEN_TTL_MS - 60_000)).ok)
  assert.deepEqual(verifyToken(SECRET, t, new Date(NOON.getTime() + TOKEN_TTL_MS + 60_000)), { ok: false, reason: 'expired' })
})

test('TOK: opening a link only shows a confirm page; a mail scanner opening it changes nothing', async () => {
  const { deps, store } = setup()
  for (const action of ['called', 'booked', 'not_fit', 'snooze', 'note_holding', 'note_tried'] as Action[]) {
    const res = await handleActionPage(get(signToken(SECRET, 1, action, NOON)), deps)
    assert.equal(res.status, 200, action)
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.match(res.headers.get('x-robots-tag')!, /noindex/)
    const body = await res.text()
    assert.match(body, /<form method="post">/, action)
    assert.match(body, /<meta name="viewport"/)
  }
  assert.equal(store.leads[0].status, 'new')
  assert.equal(store.uses.size, 0)
})

test('TOK: the confirm POST changes state once; a second tap says it was used', async () => {
  const { deps, store } = setup()
  const t = signToken(SECRET, 1, 'called', NOON)
  const first = await handleActionSubmit(post(t), deps)
  assert.equal(first.status, 200)
  assert.equal(store.leads[0].status, 'called')
  const second = await handleActionSubmit(post(t), deps)
  assert.equal(second.status, 409)
  assert.match(await second.text(), /Each button works once/)
  const page = await handleActionPage(get(t), deps)
  assert.equal(page.status, 409)
  const booked = await handleActionSubmit(post(signToken(SECRET, 1, 'booked', NOON)), deps)
  assert.equal(booked.status, 200)
  assert.equal(store.leads[0].status, 'booked')
})

test('TOK: expired and forged links show a clear page and change nothing', async () => {
  const { deps, store } = setup()
  const t = signToken(SECRET, 1, 'not_fit', new Date(NOON.getTime() - TOKEN_TTL_MS - 60_000))
  assert.equal((await handleActionSubmit(post(t), deps)).status, 410)
  assert.equal((await handleActionPage(get(t), deps)).status, 410)
  assert.equal((await handleActionSubmit(post('abc.def'), deps)).status, 400)
  assert.equal(store.leads[0].status, 'new')
})

test('TOK: snooze pushes reminders to 7:30 the next morning in Vancouver', async () => {
  const { deps, store } = setup()
  const res = await handleActionSubmit(post(signToken(SECRET, 1, 'snooze', NOON)), deps)
  assert.equal(res.status, 200)
  assert.equal(store.leads[0].follow.snoozedUntil?.toISOString(), '2026-12-10T15:30:00.000Z')
  assert.equal(store.leads[0].follow.snoozeCount, 1)
})

test('NOTE: the holding note goes only on the confirm tap, in the lead language, from Ray with reply-to, sender details and a stop line', async () => {
  const { deps, store, sent } = setup('fr')
  const t = signToken(SECRET, 1, 'note_holding', NOON)
  const preview = await handleActionPage(get(t), deps)
  assert.match(await preview.text(), /Bonjour Jane/)
  assert.equal(sent.length, 0)
  const res = await handleActionSubmit(post(t), deps)
  assert.equal(res.status, 200)
  assert.equal(sent.length, 1)
  const mail = sent[0]
  assert.deepEqual(mail.to, ['jane@acme.test'])
  assert.equal(mail.from, 'Ray Rasouli <ray@site.test>')
  assert.equal(mail.reply_to, 'ray@site.test')
  assert.equal(mail.subject, fr.leadActions.notes.holding.subject)
  assert.match(mail.text, /^Bonjour Jane,/)
  for (const part of ['Ray Rasouli', 'Awesoon Technologies Inc.', '1 Test St, Vancouver, BC, Canada', 'ray@site.test', fr.leadActions.notes.stop]) assert.ok(mail.text.includes(part), part)
  assert.equal(mail.html, undefined)
  assert.ok(store.leads[0].follow.holdingNoteSentAt)
})

test('NOTE: each note goes at most once per lead, even from a fresh link', async () => {
  const { deps, sent } = setup()
  assert.equal((await handleActionSubmit(post(signToken(SECRET, 1, 'note_tried', NOON)), deps)).status, 200)
  const fresh = signToken(SECRET, 1, 'note_tried', NOON)
  assert.equal((await handleActionPage(get(fresh), deps)).status, 409)
  assert.equal((await handleActionSubmit(post(fresh), deps)).status, 409)
  assert.equal(sent.length, 1)
  assert.match(sent[0].text, /^Hi Jane,\n\nI tried to reach you today/)
})

test('NOTE: a lead marked not a fit gets no notes', async () => {
  const { deps, sent } = setup()
  await handleActionSubmit(post(signToken(SECRET, 1, 'not_fit', NOON)), deps)
  assert.equal((await handleActionSubmit(post(signToken(SECRET, 1, 'note_holding', NOON)), deps)).status, 409)
  assert.equal(sent.length, 0)
})

function noteSetup(respond: (deliver: () => void) => Response) {
  const ctx = makeDeps(NOON)
  const delivered: string[] = []
  ctx.deps.fetch = (async (_url: string, init: RequestInit) => respond(() => delivered.push(String(init.body)))) as unknown as typeof fetch
  const parsed = parseLead(goodLead, NOON)
  if (parsed.kind === 'ok') ctx.store.add(parsed.lead)
  return { ...ctx, delivered }
}

test('NOTE: a refused send (4xx) changes nothing, so the same button works again', async () => {
  let refuse = true
  const { deps, store, delivered } = noteSetup((deliver) => {
    if (refuse) return new Response('{}', { status: 422 })
    deliver()
    return new Response('{}', { status: 200 })
  })
  const t = signToken(SECRET, 1, 'note_holding', NOON)
  assert.equal((await handleActionSubmit(post(t), deps)).status, 502)
  assert.equal(store.leads[0].follow.holdingNoteSentAt, null)
  refuse = false
  assert.equal((await handleActionSubmit(post(t), deps)).status, 200)
  assert.equal(delivered.length, 1)
})

test('NOTE: a send that may have gone out (timeout after delivery) stays marked, so it never goes twice', async () => {
  const { deps, store, delivered, setNow } = noteSetup((deliver) => {
    deliver()
    throw Object.assign(new Error('aborted'), { name: 'AbortError' })
  })
  const t = signToken(SECRET, 1, 'note_holding', NOON)
  const res = await handleActionSubmit(post(t), deps)
  assert.equal(res.status, 504)
  assert.match(await res.text(), /may or may not have reached/)
  assert.ok(store.leads[0].follow.holdingNoteSentAt)
  setNow(new Date(NOON.getTime() + 25 * 3600_000))
  const fresh = signToken(SECRET, 1, 'note_holding', new Date(NOON.getTime() + 25 * 3600_000))
  assert.equal((await handleActionSubmit(post(fresh), deps)).status, 409)
  assert.equal(delivered.length, 1)
})

test('NOTE: a note link lives 3 days; status links live 14', () => {
  const note = signToken(SECRET, 1, 'note_tried', NOON)
  const status = signToken(SECRET, 1, 'called', NOON)
  const day4 = new Date(NOON.getTime() + 4 * 86_400_000)
  assert.deepEqual(verifyToken(SECRET, note, day4), { ok: false, reason: 'expired' })
  assert.ok(verifyToken(SECRET, status, day4).ok)
})

test('TOK: status only moves forward, so an old "called" link cannot reopen a lead marked not a fit', async () => {
  const { deps, store, sent } = setup()
  const old = signToken(SECRET, 1, 'called', NOON)
  assert.equal((await handleActionSubmit(post(signToken(SECRET, 1, 'not_fit', NOON)), deps)).status, 200)
  assert.equal((await handleActionPage(get(old), deps)).status, 409)
  assert.equal((await handleActionSubmit(post(old), deps)).status, 409)
  assert.equal(store.leads[0].status, 'not_fit')
  assert.equal((await handleActionSubmit(post(signToken(SECRET, 1, 'note_holding', NOON)), deps)).status, 409)
  assert.equal(sent.length, 0)
  const page = await handleActionPage(get(signToken(SECRET, 1, 'booked', NOON)), deps)
  assert.equal(page.status, 409)
})

test('NOTE: notes exist in en, fr and es with the same parts and no em dashes', () => {
  for (const m of [en, fr, es]) {
    const n = m.leadActions.notes
    for (const text of [n.holding.subject, n.holding.body, n.holding.away, n.tried.subject, n.tried.body, n.signature, n.stop]) {
      assert.ok(text.length > 0)
      assert.ok(!text.includes('\u2014'))
    }
    assert.match(n.holding.body, /\{firstName\}/)
    assert.match(n.signature, /\{address\}/)
    assert.match(n.stop, /stop/)
  }
  assert.notEqual(fr.leadActions.notes.holding.body, en.leadActions.notes.holding.body)
  assert.notEqual(es.leadActions.notes.holding.body, en.leadActions.notes.holding.body)
})

test('AWAY: the away switch is stored, takes an optional return date, and turns off by link', async () => {
  const { deps, store } = setup()
  const on = signToken(SECRET, null, 'away_on', NOON)
  const page = await handleActionPage(get(on), deps)
  assert.match(await page.text(), /type="date"/)
  assert.equal((await handleActionSubmit(post(on, '&until=2030-01-01'), deps)).status, 400)
  assert.equal((await handleActionSubmit(post(on, '&until=2026-12-20'), deps)).status, 200)
  assert.deepEqual(store.away, { on: true, until: '2026-12-20' })
  assert.equal((await handleActionSubmit(post(on, ''), deps)).status, 409)
  assert.equal((await handleActionSubmit(post(signToken(SECRET, null, 'away_off', NOON)), deps)).status, 200)
  assert.deepEqual(store.away, { on: false, until: null })
})

test('AWAY: the line shows only while on and until its date passes', () => {
  assert.equal(awayActive({ on: true, until: null }, '2026-12-09'), true)
  assert.equal(awayActive({ on: true, until: '2026-12-20' }, '2026-12-20'), true)
  assert.equal(awayActive({ on: true, until: '2026-12-20' }, '2026-12-21'), false)
  assert.equal(awayActive({ on: false, until: null }, '2026-12-09'), false)
})

test('AWAY: contact copy carries the away line, privacy line and what happens next in all three locales', () => {
  for (const m of [en, fr, es]) {
    const c = m.contact
    assert.match(c.away.withDate, /\{date\}/)
    assert.ok(c.away.noDate && c.submitNote.next && c.success.unsaved)
    assert.match(c.submitNote.privacy, /<link>.+<\/link>/)
    assert.ok(c.industries.publicSector && c.companySizes.micro)
    assert.ok(!JSON.stringify(c).includes('\u2014'))
  }
  assert.notEqual(fr.contact.away.withDate, en.contact.away.withDate)
  assert.notEqual(es.contact.away.withDate, en.contact.away.withDate)
})
