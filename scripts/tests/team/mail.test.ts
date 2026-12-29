import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { test } from 'node:test'
import type { Email, SendResult } from '../../../src/lib/email/resend'
import { addressList, replyTo } from '../../../src/lib/team/addresses'
import { cleanHtml, htmlToText, nameOf, stableId, webhookOk } from '../../../src/lib/team/mail-text'
import { fillGaps, sendOutbox, takeEvents, type MailDeps } from '../../../src/lib/team/mail-worker'
import { loadPicture, publicAddress } from '../../../src/lib/team/pictures'

const soon = () => Date.now() + 5000

test('only news signed by Resend is taken, and never an old copy', () => {
  const secret = 'whsec_' + Buffer.from('a secret').toString('base64')
  const now = 1_800_000_000_000
  const at = String(now / 1000)
  const sign = (id: string, time: string, body: string) => 'v1,' + createHmac('sha256', 'a secret').update(`${id}.${time}.${body}`).digest('base64')
  const headers = (id: string, time: string, signature: string) => new Headers({ 'svix-id': id, 'svix-timestamp': time, 'svix-signature': signature })
  assert.equal(webhookOk(headers('m1', at, sign('m1', at, '{}')), '{}', secret, now), true)
  assert.equal(webhookOk(headers('m1', at, 'v1,AAAA ' + sign('m1', at, '{}')), '{}', secret, now), true)
  assert.equal(webhookOk(headers('m1', at, sign('m1', at, '{}')), '{"x":1}', secret, now), false)
  assert.equal(webhookOk(headers('m2', at, sign('m1', at, '{}')), '{}', secret, now), false)
  assert.equal(webhookOk(headers('m1', at, sign('m1', at, '{}')), '{}', secret, now + 301_000), false)
  assert.equal(webhookOk(headers('m1', 'x', sign('m1', 'x', '{}')), '{}', secret, now), false)
  assert.equal(webhookOk(new Headers(), '{}', secret, now), false)
})

test('a designed email loses everything that could run, call out or cover the page', () => {
  const { html, pictures } = cleanHtml(`<style>@import url(https://a.b)</style><script>x()</script><p onclick="x()" style="color:red;background:url(https://a.b/t);position:fixed">Hi</p>
    <img src="https://a.b/p.png" srcset="https://a.b/2 2x" onerror="x()"><img src="http://a.b/q.png"><img src="//a.b/r.png"><img src="data:image/svg+xml;base64,AAAA"><img src="data:image/png;base64,AAAA">
    <a href="javascript:x()">a</a><a href="https://ok.com">b</a><iframe src="https://a.b"></iframe><form action="https://a.b"><input></form><svg onload="x()"></svg><meta http-equiv="refresh" content="0;url=https://a.b"><base href="https://a.b"><div style="background:u\\72l(https://a.b)">z</div>`)
  assert.doesNotMatch(html, /script|onclick|onerror|onload|url\(|import|position|iframe|form|input|<svg|svg\+xml|meta|base href|javascript|srcset|a\.b|\\/i)
  assert.match(html, /color:red/)
  assert.match(html, /href="https:\/\/ok\.com" target="_blank" rel="noopener noreferrer"/)
  assert.match(html, /data:image\/png;base64,AAAA/)
  assert.deepEqual(pictures, ['https://a.b/p.png'])
  assert.match(cleanHtml('<img src="https://a.b/p.png">', new Map([['https://a.b/p.png', 'data:image/png;base64,BBBB']])).html, /BBBB/)
})

test('plain words show where a link really goes', () => {
  assert.equal(htmlToText('<title>t</title><style>p{}</style><p>Hi&nbsp;there &amp; you</p><p><a href="https://evil.com">www.bank.com</a></p>'), 'Hi there & you\nwww.bank.com (https://evil.com)')
})

test('names, addresses and who gets the answer', () => {
  assert.equal(nameOf('"Sam Lee" <sam@x.com>'), 'Sam Lee')
  assert.equal(nameOf('sam@x.com'), null)
  assert.deepEqual(addressList('A@x.com, Sam <b@y.com>; a@x.com'), ['a@x.com', 'b@y.com'])
  const mail = { direction: 'in' as const, from: 'sam@x.com', to: ['me@a.com', 'jo@x.com'], cc: ['ann@x.com'] }
  assert.deepEqual(replyTo(mail, ['me@a.com'], false), { to: ['sam@x.com'], cc: [] })
  assert.deepEqual(replyTo(mail, ['me@a.com'], true), { to: ['sam@x.com'], cc: ['jo@x.com', 'ann@x.com'] })
  assert.deepEqual(replyTo({ ...mail, reply_to: ['help@x.com'] }, ['me@a.com'], false).to, ['help@x.com'])
  assert.deepEqual(replyTo({ ...mail, direction: 'out' }, ['sam@x.com'], false).to, ['me@a.com', 'jo@x.com'])
  assert.equal(stableId('a', 'b'), stableId('a', 'b'))
  assert.notEqual(stableId('a', 'b'), stableId('a', 'c'))
})

test('pictures never come from inside our own network', async () => {
  for (const bad of ['127.0.0.1', '10.1.2.3', '172.20.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '::1', '::ffff:127.0.0.1', 'fd00::1']) assert.equal(publicAddress(bad), false, bad)
  assert.equal(publicAddress('93.184.216.34'), true)
  for (const url of ['http://a.com/x.png', 'https://127.0.0.1/x.png', 'https://[::1]/x.png', 'https://a.com:8443/x.png', 'https://u:p@a.com/x.png', 'file:///etc/passwd', 'nope', 'https://localhost/x.png']) assert.equal(await loadPicture(url, 1000), null, url)
})

/** Answers each database question by a word in it, and keeps what was asked. */
function fake(answers: Record<string, (values: unknown[]) => unknown[]>, more: Partial<MailDeps> = {}) {
  const asked: { sql: string; values: unknown[] }[] = []
  const files = new Map<string, Buffer>()
  const t = Object.assign(
    async (parts: TemplateStringsArray, ...values: unknown[]) => {
      const sql = parts.join('?')
      asked.push({ sql, values })
      return Object.entries(answers).find(([word]) => sql.includes(word))?.[1](values) ?? []
    },
    { json: (x: unknown) => x },
  )
  const deps: MailDeps = {
    work: (run) => run(t as never),
    store: { put: async (key, body) => void files.set(key, body), get: async (key) => files.get(key) ?? Promise.reject(new Error('missing')) },
    api: async () => assert.fail('no api expected'),
    download: async (url) => Buffer.from(`bytes of ${url}`),
    send: async () => assert.fail('no send expected'),
    ...more,
  }
  return { asked, files, deps }
}
const once = <T,>(...list: T[]) => () => (list.length ? [list.shift()!] : [])

test('an arriving email is kept whole before it is written down', async () => {
  const { asked, files, deps } = fake(
    { next_event: once({ id: 'e1', kind: 'email.received', provider_id: 'p1', payload: {} }) },
    {
      api: async (path) =>
        path.includes('/attachments')
          ? { has_more: false, data: [{ id: 'a1', filename: 'plan\u0000 .pdf', content_type: 'application/pdf', content_disposition: 'attachment', content_id: null, download_url: 'u/a1' }, { id: 'a2', filename: 'logo.png', content_type: 'image/png', content_disposition: 'inline', content_id: 'c', download_url: 'u/a2' }] }
          : { from: 'sam@x.com', to: ['maya@awesoon.test'], subject: `Hi\u0000${'x'.repeat(996)}\u{1F600}`, html: '<p>Hello</p>', text: '', headers: { From: 'Sam <sam@x.com>', References: '<r1> <r2>' }, reply_to: ['Help <help@x.com>'], message_id: '<m1>', authentication: { dmarc: 'pass' }, raw: { download_url: 'u/raw' } },
    },
  )
  assert.deepEqual(await takeEvents(deps, soon()), { done: 1, failed: 0 })
  const file = stableId('e1', 'a1')
  assert.deepEqual([...files.keys()], ['original/e1', `file/${file}`, `file/${stableId('e1', 'a2')}`, 'html/e1'])
  const saved = asked.find((q) => q.sql.includes('save_received'))!
  const message = saved.values[4] as Record<string, unknown>
  // Cut in the middle of an emoji: the half that is left becomes a plain mark, never a broken character.
  assert.equal(message.subject, `Hi${'x'.repeat(996)}\uFFFD`)
  assert.equal(message.text, 'Hello')
  assert.equal(message.from_name, 'Sam')
  assert.deepEqual(message.reply_to, ['help@x.com'])
  assert.deepEqual(message.references, ['<r1>', '<r2>'])
  assert.deepEqual((saved.values[5] as { name: string; inline: boolean }[]).map((f) => [f.name, f.inline]), [['plan .pdf', false], ['logo.png', true]])
})

test('forwarded mail that names only an outside address is kept', async () => {
  const mail = { from: 'a@b.com', to: ['me@gmail.test'], received_for: ['me@gmail.test'], raw: { download_url: 'u' } }
  const api = async (path: string) => (path === '/domains' ? { data: [{ name: 'relta.test' }] } : path.includes('/attachments') ? { has_more: false, data: [] } : mail)
  const run = async (more: object) => {
    const { asked, deps } = fake({ next_event: once({ id: 'e1', kind: 'email.received', provider_id: 'p1', payload: {} }) }, { api: async (path) => { const got = await api(path); return got === mail ? { ...mail, ...more } : got } })
    assert.deepEqual(await takeEvents(deps, soon()), { done: 1, failed: 0 })
    return asked.some((q) => q.sql.includes('save_received')) && !asked.some((q) => q.sql.includes('skip_event'))
  }
  assert.equal(await run({}), true)
  assert.equal(await run({ received_for: ['x@relta.test', 'me@gmail.test'] }), true)
  assert.equal(await run({ received_for: ['x@relta.test'], bcc: ['Support <support@awesoontechnologies.com>'] }), true)
})

test('mail that came to another domain on the account is left alone', async () => {
  const { asked, files, deps } = fake({ next_event: once({ id: 'e1', kind: 'email.received', provider_id: 'p1', payload: {} }) }, { api: async (path) => path === '/domains' ? { data: [{ name: 'Relta.test' }] } : ({ from: 'a@b.com', to: ['x@relta.test'], received_for: ['x@relta.test'], raw: { download_url: 'u' } }) })
  assert.deepEqual(await takeEvents(deps, soon()), { done: 1, failed: 0 })
  assert.equal(files.size, 0)
  assert.equal(asked.some((q) => q.sql.includes('save_received')), false)
  assert.equal(asked.some((q) => q.sql.includes('skip_event')), true)
})

test('an email that cannot be fetched waits for another try and does not stop the next', async () => {
  const { asked, deps } = fake(
    { next_event: once({ id: 'e1', kind: 'email.received', provider_id: 'p1', payload: {} }, { id: 'e2', kind: 'email.delivered', provider_id: 'p2', payload: { message_id: '<x>' } }), save_send_event: () => [{ ours: true }] },
    { api: async () => { throw new Error('resend 500') } },
  )
  assert.deepEqual(await takeEvents(deps, soon()), { done: 1, failed: 1 })
  assert.deepEqual(asked.find((q) => q.sql.includes('fail_event'))!.values, ['e1', 'resend 500'])
  assert.equal(asked.some((q) => q.sql.includes('save_received')), false)
})

const outgoing = { from_address: 'maya@a.com', from_name: 'Maya "M" Chen', to_addresses: ['x@y.com'], cc_addresses: [], bcc_addresses: [], subject: 'S', body_text: 'B', in_reply_to: '<r>', reference_ids: ['<q>', '<r>'], attachments: [{ id: 'f1', name: 'a.txt', mime: 'text/plain' }] }
const sendWith = async (result: SendResult | Error, stored = true) => {
  let email: Email | null = null
  const { asked, files, deps } = fake(
    { next_send: once({ message_id: 'm1', request_id: 'r1' }), get_message: () => [{ m: outgoing }] },
    { send: async (e) => { email = e; if (result instanceof Error) throw result; return result } },
  )
  if (stored) files.set('file/f1', Buffer.from('hello'))
  await sendOutbox(deps, soon())
  return { email: email as Email | null, outcome: asked.find((q) => q.sql.includes('finish_send'))!.values.slice(1) }
}

test('sent mail: one request id, the right sender, and an honest outcome', async () => {
  const good = await sendWith({ ok: true, id: 'P1' })
  assert.deepEqual(good.outcome, ['sent', 'P1', null])
  assert.equal(good.email!.idempotencyKey, 'r1')
  assert.equal(good.email!.from, '"Maya M Chen" <maya@a.com>')
  assert.deepEqual(good.email!.headers, { 'In-Reply-To': '<r>', References: '<q> <r>' })
  assert.equal(good.email!.attachments![0].content, Buffer.from('hello').toString('base64'))
  assert.equal((await sendWith({ ok: false, definite: true, error: 'resend 422' })).outcome[0], 'refused')
  assert.equal((await sendWith({ ok: false, definite: false, error: 'resend 500' })).outcome[0], 'unsure')
  assert.equal((await sendWith(new Error('timeout'))).outcome[0], 'unsure')
  const missing = await sendWith({ ok: true, id: 'P1' }, false)
  assert.equal(missing.email, null)
  assert.equal(missing.outcome[0], 'unsure')
})

test('mail Resend forgot to mention is found, page by page, and no further back than asked', async () => {
  const now = Date.parse('2026-12-28T12:00:00Z')
  const pages: Record<string, unknown> = {
    '/emails/receiving?limit=100': { has_more: true, data: [{ id: 'a', created_at: '2026-12-28T11:00:00Z' }] },
    '/emails/receiving?limit=100&after=a': { has_more: true, data: [{ id: 'b', created_at: '2026-12-27T13:00:00Z' }, { id: 'c', created_at: '2026-12-26T11:00:00Z' }] },
  }
  const { asked, deps } = fake({ add_event: ([key]) => [{ fresh: key === 'received:b' }] }, { api: async (path) => pages[path] ?? assert.fail(path) })
  assert.equal(await fillGaps(deps, 24, now), 1)
  assert.deepEqual(asked.map((q) => q.values[1]), ['a', 'b'])
})
