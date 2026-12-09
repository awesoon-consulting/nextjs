import { createHash, timingSafeEqual } from 'node:crypto'
import { sendEmail } from '../email/resend'
import { digestEmail, groupedEmail, stepEmail } from './emails'
import { digestDue, ladderStep } from './ladder'
import { GROUPED_DAILY_CAP, GROUPED_EVERY_MS, LEAD_DAILY_CAP, LEAD_MAIL_KINDS } from './quota'
import { sendAlert, type LeadDeps } from './submit'
import { local } from './time'

export type TickReport = {
  backfilled: number
  alerts: Record<'sent' | 'held' | 'failed', number>
  grouped: number
  steps: number
  stuck: string[]
  digest: 'sent' | 'failed' | 'not due'
  skipped: boolean
  errors: string[]
}

export function cronAuthorized(request: Request, secret: string | undefined) {
  if (!secret) return false
  const given = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export async function runTick(deps: LeadDeps): Promise<TickReport> {
  const store = deps.store!
  const report: TickReport = { backfilled: 0, alerts: { sent: 0, held: 0, failed: 0 }, grouped: 0, steps: 0, stuck: [], digest: 'not due', skipped: false, errors: [] }
  if (!(await store.claimTick())) {
    report.skipped = true
    return report
  }
  try {
    await tick(deps, report)
  } finally {
    await store.releaseTick()
  }
  return report
}

async function tick(deps: LeadDeps, report: TickReport) {
  const { env } = deps
  const store = deps.store!
  const step = async (name: string, task: () => Promise<void>) => {
    try {
      await task()
    } catch (err) {
      report.errors.push(`${name}: ${err instanceof Error ? err.message.slice(0, 200) : 'unknown error'}`)
    }
  }
  const send = async (kind: string, leadId: number | null, idempotencyKey: string, email: { subject: string; text: string; html: string }) => {
    const result = await sendEmail(env.resendKey!, { from: env.alertFrom, to: env.alertTo!, ...email, idempotencyKey }, deps.fetch)
    await store.logEvent({ kind, ok: result.ok, leadId, detail: result.ok ? null : result.error })
    return result.ok
  }

  await step('backfill', async () => {
    report.backfilled = await store.backfillFollowups()
  })
  await step('stuck runs', async () => {
    report.stuck = await store.failStuckRuns()
  })
  if (!env.resendKey || !env.alertTo) {
    report.errors.push('RESEND_API_KEY or LEAD_ALERT_TO is not set')
    return
  }

  await step('retry alerts', async () => {
    for (const lead of await store.unalerted()) report.alerts[await sendAlert(deps, lead)]++
  })

  await step('grouped alert', async () => {
    const held = await store.heldUngrouped()
    if (held.length === 0) return
    const last = await store.lastEventAt('grouped')
    if (last && deps.now().getTime() - last.getTime() < GROUPED_EVERY_MS) return
    if ((await store.mailsToday(['grouped'])) >= GROUPED_DAILY_CAP) return
    const now = deps.now()
    if (await send('grouped', null, `lead-grouped-${createHash('sha256').update(held.map((l) => l.id).join(',')).digest('hex').slice(0, 32)}`, groupedEmail(env, held, now))) {
      await store.markGrouped(held.map((l) => l.id))
      report.grouped = held.length
    }
  })

  await step('reminders', async () => {
    const now = deps.now()
    for (const lead of await store.openLeads()) {
      const due = ladderStep(
        { createdAt: lead.createdAt, status: lead.status, snoozedUntil: lead.follow.snoozedUntil, reminderSentAt: lead.follow.reminderSentAt, dueTodaySentAt: lead.follow.dueTodaySentAt },
        now,
      )
      if (!due) continue
      if ((await store.mailsToday(LEAD_MAIL_KINDS)) >= LEAD_DAILY_CAP) return
      const round = lead.follow.snoozeCount
      if (await send(due, lead.id, `lead-${due}-${lead.id}-${round}`, stepEmail(env, lead, due, now))) {
        await store.markStep(lead.id, due)
        report.steps++
      }
    }
  })

  await step('digest', async () => {
    const now = deps.now()
    if (!digestDue(now, await store.eventToday('digest'))) return
    const today = local(now).day
    const data = await store.digestData()
    const ok = await send('digest', null, `lead-digest-${today}`, digestEmail(env, data, await store.getAway(), today, now))
    report.digest = ok ? 'sent' : 'failed'
  })

  await step('cleanup', () => store.cleanup())
}
