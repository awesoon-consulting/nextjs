import { sendEmail, type Email, type SendResult } from '@/src/lib/email/resend'
import { asWorker, type Tx } from './db'
import { noticeEmail, type Facts, type Rendered } from './emails'
import { inboxesOn, need, type Language } from './env'
import { inviteToken } from './token'

export const FROM = 'Awesoon Team <team@awesoontechnologies.com>'
type Send = (email: Email) => Promise<SendResult>
type Work = <T>(run: (t: Tx) => Promise<T>) => Promise<T>
type Deps = { work: Work; send: Send }

export const teamMail = (id: string, to: string, mail: Rendered): Email => ({
  from: FROM,
  to,
  subject: mail.subject,
  text: mail.text,
  html: mail.html,
  idempotencyKey: id,
  headers: { 'Auto-Submitted': 'auto-generated' },
})

const live = (): Deps => ({ work: asWorker, send: (email) => sendEmail(need('RESEND_API_KEY'), email) })

// Only a bad address or a bad message is final. A busy or misconfigured mail service is worth another try.
export const outcome = (sent: SendResult) => (sent.ok ? (sent.id ? 'sent' : 'unknown') : /^resend (400|422)$/.test(sent.error) ? 'refused' : 'unknown')

/** Sends what is due. Claiming, sending and recording are separate steps, so a crash can only repeat a send under the same key. */
export async function sendNotices({ plan = false, max = 40, inboxes = inboxesOn() }: { plan?: boolean; max?: number; inboxes?: boolean } = {}, deps: Deps = live()) {
  const report = { sent: 0, skipped: 0, failed: 0 }
  if (plan) {
    await deps.work((t) => t`select team_private.check_limits()`)
    await deps.work((t) => t`select team_private.plan_notices(${inboxes})`)
  }
  for (let i = 0; i < max; i++) {
    const [notice] = await deps.work((t) => t`select * from team_private.next_notice(${inboxes})`)
    if (!notice) break
    const id = notice.notice_id as string
    const [{ facts }] = await deps.work((t) => t<{ facts: Facts | null }[]>`select team_private.notice_facts(${id}::uuid) as facts`)
    const count = facts?.person_id ? Number(notice.items[0]) : undefined
    const link = facts?.person_id && count ? `/join?t=${inviteToken(facts.person_id, count)}` : null
    let mail: Rendered | null = null
    try {
      mail = facts && noticeEmail(notice.kind, notice.language as Language, { ...facts, role: facts.role ?? notice.role, sent_count: count }, link)
    } catch (error) {
      // One email that cannot be written must not hold up everyone else's.
      console.error('team notice could not be written', notice.kind, (error as Error).name)
    }
    const sent: SendResult = mail ? await deps.send(teamMail(id, notice.email, mail)) : { ok: false, definite: true, error: 'nothing left to say' }
    const result = mail ? outcome(sent) : 'refused'
    await deps.work((t) => t`select team_private.finish_notice(${id}::uuid, ${result}, ${sent.ok ? (sent.id ?? null) : null}, ${sent.ok ? null : sent.error})`)
    if (!mail) report.skipped++
    else if (result === 'sent') report.sent++
    else report.failed++
  }
  return report
}
