import { createHash } from 'node:crypto'
import { addressList } from './addresses'
import { sendEmail, type Email, type SendResult } from '@/src/lib/email/resend'
import { adminAuth } from './auth'
import { asWorker, type Tx } from './db'
import { MAIL_DOMAIN, mailRuns, need } from './env'
import { htmlToText, messageIds, nameOf, stableId } from './mail-text'

export const MAIL_BUCKET = 'team-mail'
const API = 'https://api.resend.com'

type Work = <T>(run: (t: Tx) => Promise<T>) => Promise<T>
export type Store = { put: (key: string, body: Buffer, type: string) => Promise<void>; get: (key: string) => Promise<Buffer> }
export type MailDeps = { work: Work; store: Store; api: (path: string) => Promise<unknown>; download: (url: string) => Promise<Buffer>; send: (email: Email) => Promise<SendResult> }

export const mailStore = (): Store => {
  const bucket = adminAuth().storage.from(MAIL_BUCKET)
  return {
    put: async (key, body, type) => {
      const { error } = await bucket.upload(key, body, { contentType: type, upsert: true })
      if (error) throw new Error(`storage ${error.message}`)
    },
    get: async (key) => {
      const { data, error } = await bucket.download(key)
      if (error) throw new Error(`storage ${error.message}`)
      return Buffer.from(await data.arrayBuffer())
    },
  }
}

const live = (): MailDeps => ({
  work: asWorker,
  store: mailStore(),
  api: async (path) => {
    const res = await fetch(API + path, { headers: { Authorization: `Bearer ${need('RESEND_TEAM_KEY')}` }, signal: AbortSignal.timeout(20000), cache: 'no-store' })
    if (!res.ok) throw new Error(`resend ${res.status}`)
    return res.json()
  },
  download: async (url) => {
    const res = await fetch(url, { signal: AbortSignal.timeout(60000), cache: 'no-store' })
    if (!res.ok) throw new Error(`download ${res.status}`)
    return Buffer.from(await res.arrayBuffer())
  },
  send: (email) => sendEmail(process.env.RESEND_TEAM_SEND_KEY || need('RESEND_TEAM_KEY'), email),
})

type Received = {
  from: string
  to?: string[]
  cc?: string[]
  bcc?: string[]
  reply_to?: string[] | null
  received_for?: string[]
  subject?: string | null
  html?: string | null
  text?: string | null
  headers?: Record<string, unknown>
  message_id?: string
  authentication?: Record<string, string> | null
  raw?: { download_url: string } | null
}
type Attached = { id: string; filename: string | null; content_type: string | null; content_disposition: string | null; content_id: string | null; download_url: string }
export type Event = { id: string; kind: string; provider_id: string; payload: { message_id?: string } }

/** Postgres refuses a zero byte and half an emoji, and one such character would hold up the email forever. */
const tidy = <T,>(value: T): T => (typeof value === 'string' ? Buffer.from(value.replaceAll('\u0000', '')).toString() : Array.isArray(value) ? value.map(tidy) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, tidy(v)])) : value) as T

const domainOf = (address: string) => address.toLowerCase().replace(/>?\s*$/, '').split('@').pop() ?? ''
const sha256 = (body: Buffer) => createHash('sha256').update(body).digest('hex')

/** Files first, then one database step that writes everything or nothing. A second try uses the same names, so nothing doubles. */
async function saveReceived(event: Event, d: MailDeps) {
  const mail = (await d.api(`/emails/receiving/${event.provider_id}`)) as Received
  const recipients = [...(mail.to ?? []), ...(mail.cc ?? []), ...(mail.bcc ?? []), ...(mail.received_for ?? [])]
  // One Resend account can receive for several domains. Only mail that surely came to another of them is skipped.
  // received_for comes from headers, so forwarded mail can name an outside address: that is saved, as a hidden copy.
  if (mail.received_for?.length && !recipients.some((a) => domainOf(a) === MAIL_DOMAIN)) {
    const { data } = (await d.api('/domains')) as { data: { name: string }[] }
    const others = new Set(data.map((x) => x.name.toLowerCase()))
    if (mail.received_for.every((a) => others.has(domainOf(a)))) {
      await d.work((t) => t`select team_private.skip_event(${event.id}::uuid)`)
      return
    }
  }
  if (!mail.raw?.download_url) throw new Error('no original yet')
  const header = (name: string) => Object.entries(mail.headers ?? {}).find(([key]) => key.toLowerCase() === name)?.[1]
  const original = await d.download(mail.raw.download_url)
  const key = `original/${event.id}`
  await d.store.put(key, original, 'message/rfc822')

  const files: { id: string; name: string; mime: string; bytes: number; sha256: string; inline: boolean }[] = []
  for (let after = ''; ; ) {
    const page = (await d.api(`/emails/receiving/${event.provider_id}/attachments?limit=100${after && `&after=${after}`}`)) as { has_more: boolean; data: Attached[] }
    for (const a of page.data) {
      const body = await d.download(a.download_url)
      const id = stableId(event.id, a.id)
      await d.store.put(`file/${id}`, body, 'application/octet-stream')
      files.push({ id, name: (a.filename || 'file').slice(0, 255), mime: a.content_type || 'application/octet-stream', bytes: body.length, sha256: sha256(body), inline: a.content_disposition === 'inline' && Boolean(a.content_id) && Boolean(a.content_type?.startsWith('image/')) })
    }
    if (!page.has_more || !page.data.length) break
    after = page.data[page.data.length - 1].id
  }

  const html = mail.html?.trim() ? mail.html : null
  const htmlKey = html ? `html/${event.id}` : null
  if (html) await d.store.put(htmlKey!, Buffer.from(html), 'application/octet-stream')
  const message = {
    message_id: mail.message_id ?? null,
    in_reply_to: messageIds(header('in-reply-to'))[0] ?? null,
    references: messageIds(header('references')).slice(-50),
    from: mail.from,
    from_name: nameOf(String(header('from') ?? '')),
    to: mail.to ?? [],
    cc: mail.cc ?? [],
    reply_to: addressList((mail.reply_to ?? []).join(',')).filter((a) => a.includes('@')).slice(0, 10),
    recipients,
    subject: (mail.subject ?? '').slice(0, 1000),
    text: (mail.text?.trim() ? mail.text : html ? htmlToText(html) : '').slice(0, 1_000_000),
    checks: mail.authentication ?? {},
    html_key: htmlKey,
  }
  await d.work((t) => t`select team_private.save_received(${event.id}::uuid, ${key}, ${sha256(original)}, ${original.length}, ${t.json(tidy(message))}, ${t.json(tidy(files))})`)
}

const STATE: Record<string, string> = { 'email.sent': 'sent', 'email.delivered': 'delivered', 'email.bounced': 'bounced', 'email.failed': 'bounced', 'email.suppressed': 'bounced', 'email.complained': 'complained' }
export const wanted = (kind: string) => kind === 'email.received' || kind in STATE

export async function takeEvents(d: MailDeps, until: number) {
  let done = 0
  let failed = 0
  while (Date.now() < until) {
    const [event] = await d.work((t) => t<Event[]>`select id, kind, provider_id, payload from team_private.next_event()`)
    if (!event) break
    try {
      if (event.kind === 'email.received') await saveReceived(event, d)
      else {
        const [{ ours }] = await d.work((t) => t<{ ours: boolean }[]>`select team_private.save_send_event(${event.id}::uuid, ${event.provider_id}, ${STATE[event.kind]}, ${event.payload.message_id ?? null}) as ours`)
        if (!ours) throw new Error('not one of ours, or not yet')
      }
      done++
    } catch (error) {
      failed++
      await d.work((t) => t`select team_private.fail_event(${event.id}::uuid, ${(error as Error).message})`)
    }
  }
  return { done, failed }
}

type Outgoing = {
  from_address: string
  from_name: string | null
  to_addresses: string[]
  cc_addresses: string[]
  bcc_addresses: string[]
  subject: string
  body_text: string
  in_reply_to: string | null
  reference_ids: string[]
  attachments: { id: string; name: string; mime: string }[]
}

export async function sendOutbox(d: MailDeps, until: number) {
  let sent = 0
  while (Date.now() < until) {
    const [next] = await d.work((t) => t<{ message_id: string; request_id: string }[]>`select message_id, request_id from team_private.next_send()`)
    if (!next) break
    const [{ m }] = await d.work((t) => t<{ m: Outgoing }[]>`select team_private.get_message(${next.message_id}::uuid) as m`)
    let result: SendResult
    try {
      const attachments = []
      for (const a of m.attachments) attachments.push({ filename: a.name, content: (await d.store.get(`file/${a.id}`)).toString('base64'), content_type: a.mime })
      result = await d.send({
        from: m.from_name ? `"${m.from_name.replace(/["\\\r\n]/g, '')}" <${m.from_address}>` : m.from_address,
        to: m.to_addresses,
        cc: m.cc_addresses,
        bcc: m.bcc_addresses,
        subject: m.subject,
        text: m.body_text || ' ',
        attachments,
        idempotencyKey: next.request_id,
        headers: m.in_reply_to ? { 'In-Reply-To': m.in_reply_to, References: m.reference_ids.slice(-20).join(' ') } : undefined,
      })
    } catch (error) {
      result = { ok: false, definite: false, error: (error as Error).message }
    }
    const refused = !result.ok && /^resend (400|413|422)$/.test(result.error)
    const outcome = result.ok && result.id ? 'sent' : refused ? 'refused' : 'unsure'
    await d.work((t) => t`select team_private.finish_send(${next.message_id}::uuid, ${outcome}, ${result.ok ? (result.id ?? null) : null}, ${result.ok ? null : result.error})`)
    if (outcome === 'sent') sent++
    if (!result.ok && result.error.startsWith('resend 429')) break
  }
  return sent
}

/** Resend can miss telling us. This compares its list with ours and adds what is missing. */
export async function fillGaps(d: MailDeps, hours: number, now = Date.now()) {
  const oldest = now - hours * 3600_000
  let added = 0
  for (let after = '', pages = 0; pages < 200; pages++) {
    const page = (await d.api(`/emails/receiving?limit=100${after && `&after=${after}`}`)) as { has_more: boolean; data: { id: string; created_at: string }[] }
    for (const mail of page.data) {
      if (Date.parse(mail.created_at) < oldest) return added
      const [{ fresh }] = await d.work((t) => t<{ fresh: boolean }[]>`select team_private.add_event(${`received:${mail.id}`}, 'email.received', ${mail.id}, '{}') as fresh`)
      if (fresh) added++
    }
    if (!page.has_more || !page.data.length) break
    after = page.data[page.data.length - 1].id
  }
  return added
}

export async function runMail({ gaps = 0, seconds = 80 }: { gaps?: number; seconds?: number } = {}, deps?: MailDeps) {
  if (!mailRuns()) return { off: true as const }
  const d = deps ?? live()
  const until = Date.now() + seconds * 1000
  const sent = await sendOutbox(d, until)
  // Asked before comparing, so a key that stopped working still raises the alarm.
  if (gaps) await d.work((t) => t`select team_private.check_mail(false)`)
  const missed = gaps ? await fillGaps(d, gaps) : 0
  if (gaps) await d.work((t) => t`select team_private.check_mail(true)`)
  return { sent, missed, ...(await takeEvents(d, until)) }
}
