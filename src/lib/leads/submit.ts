import { createHash } from 'node:crypto'
import { sendEmail } from '../email/resend'
import { alertEmail, unsavedEmail } from './emails'
import type { LeadEnv } from './env'
import { LEAD_DAILY_CAP, LEAD_MAIL_KINDS, LEAD_RATE_LIMIT } from './quota'
import type { LeadStore, StoredLead } from './store'
import { parseLead, type Lead } from './validate'

export type LeadDeps = {
  env: LeadEnv
  store: LeadStore | null
  fetch: typeof fetch
  now: () => Date
  mirror?: (lead: Lead) => Promise<void>
}

// Without a secret salt an IPv4 hash can be reversed by brute force, so nothing is stored or keyed on it.
export function hashIp(ip: string, salt = process.env.LEAD_IP_SALT || process.env.CRON_SECRET || ''): string | null {
  if (salt.length < 16) return null
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex')
}

function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? request.headers.get('x-real-ip') ?? 'unknown'
}

function errorText(err: unknown) {
  return err instanceof Error ? err.message.slice(0, 200) : 'unknown error'
}

// Errors in bookkeeping never change what the visitor is told: the lead is already saved or already emailed.
async function quietly(task: () => Promise<unknown>) {
  try {
    await task()
  } catch (err) {
    console.error('lead bookkeeping failed:', errorText(err))
  }
}

export async function sendAlert(deps: LeadDeps, lead: StoredLead): Promise<'sent' | 'held' | 'failed'> {
  const { env, store } = deps
  if (!store) return 'failed'
  if (!env.resendKey || !env.alertTo) {
    await quietly(() => store.markAlert(lead.id, { sent: false, error: 'RESEND_API_KEY or LEAD_ALERT_TO is not set' }))
    return 'failed'
  }
  if ((await store.mailsToday(LEAD_MAIL_KINDS)) >= LEAD_DAILY_CAP) {
    await store.markAlert(lead.id, { held: true })
    await quietly(() => store.logEvent({ kind: 'lead_held', ok: false, leadId: lead.id }))
    return 'held'
  }
  const now = deps.now()
  const email = alertEmail(env, lead, now)
  const result = await sendEmail(
    env.resendKey,
    { from: env.alertFrom, to: env.alertTo, subject: email.subject, text: email.text, html: email.html, idempotencyKey: `lead-alert-${lead.id}` },
    deps.fetch,
  )
  await quietly(() => store.markAlert(lead.id, result.ok ? { sent: true } : { sent: false, error: result.error }))
  await quietly(() => store.logEvent({ kind: 'alert', ok: result.ok, leadId: lead.id, detail: result.ok ? null : result.error }))
  return result.ok ? 'sent' : 'failed'
}

export async function handleSubmit(request: Request, deps: LeadDeps): Promise<Response> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = parseLead(body, deps.now())
  if (parsed.kind === 'bot') return Response.json({ success: true, saved: true })
  if (parsed.kind === 'invalid') return Response.json({ error: 'Validation failed.', details: parsed.errors }, { status: 400 })
  const lead = parsed.lead

  const { env, store } = deps
  const ipHash = hashIp(clientIp(request))
  let limited = false
  if (!ipHash) console.error('lead rate limit is off: set LEAD_IP_SALT')
  else if (store) {
    try {
      limited = await store.rateHit(`lead:${ipHash}`, LEAD_RATE_LIMIT)
    } catch (err) {
      console.error('lead rate limit check failed:', errorText(err))
    }
  }
  if (limited) {
    await quietly(() => store!.logEvent({ kind: 'rate_limited', ok: false, ref: ipHash!.slice(0, 12) }))
    return Response.json({ error: 'Too many requests.' }, { status: 429 })
  }

  let id: number | null
  try {
    if (!store) throw new Error('no database configured')
    id = await store.saveLead(lead, { ipHash, userAgent: request.headers.get('user-agent')?.slice(0, 500) ?? null })
  } catch (err) {
    const error = errorText(err)
    console.error('lead save failed:', error)
    let emailed = false
    if (env.resendKey && env.alertTo) {
      const now = deps.now()
      const email = unsavedEmail(lead, error, now)
      const key = createHash('sha256').update(`${lead.email}|${lead.submittedAt}`).digest('hex').slice(0, 32)
      const result = await sendEmail(
        env.resendKey,
        { from: env.alertFrom, to: env.alertTo, replyTo: lead.email, subject: email.subject, text: email.text, html: email.html, idempotencyKey: `lead-unsaved-${key}` },
        deps.fetch,
      )
      emailed = result.ok
    }
    if (store) await quietly(() => store.logEvent({ kind: 'unsaved', ok: emailed, detail: error }))
    if (emailed) return Response.json({ success: true, saved: false }, { status: 202 })
    return Response.json({ error: 'Failed to save submission.' }, { status: 500 })
  }

  if (id === null) return Response.json({ success: true, saved: true })

  await quietly(async () => {
    const stored = await store.getLead(id)
    if (stored) await sendAlert(deps, stored)
  })
  if (deps.mirror) await quietly(() => deps.mirror!(lead))

  return Response.json({ success: true, saved: true })
}
