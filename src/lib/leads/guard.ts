import { WAITLIST_DAILY_CAP, WAITLIST_MAIL_KINDS } from './quota'
import type { LeadStore } from './store'

export type MailGuard = { allow: () => Promise<boolean>; record: (kind: string, ok: boolean, ref: string) => Promise<void> }
export type GuardedSend = { kind: string; send: () => Promise<boolean> }

export function waitlistGuard(store: LeadStore | null): MailGuard | undefined {
  if (!store) return undefined
  return {
    allow: async () => (await store.mailsToday(WAITLIST_MAIL_KINDS)) < WAITLIST_DAILY_CAP,
    record: (kind, ok, ref) => store.logEvent({ kind, ok, ref }),
  }
}

// The cap and the log are best effort: if the database cannot answer, the emails still go.
export async function guardedSends(guard: MailGuard | undefined, ref: string, sends: GuardedSend[]): Promise<void> {
  if (sends.length === 0) return
  const record = async (kind: string, ok: boolean) => {
    try {
      await guard?.record(kind, ok, ref)
    } catch (err) {
      console.error('waitlist mail log failed:', err instanceof Error ? err.message : 'unknown error')
    }
  }
  let allowed = true
  try {
    if (guard) allowed = await guard.allow()
  } catch (err) {
    console.error('waitlist mail cap check failed:', err instanceof Error ? err.message : 'unknown error')
  }
  if (!allowed) {
    await record('waitlist_capped', false)
    return
  }
  const outcomes = await Promise.allSettled(sends.map((s) => s.send()))
  for (const [i, outcome] of outcomes.entries()) {
    const ok = outcome.status === 'fulfilled' && outcome.value === true
    if (!ok) console.error(`${sends[i].kind} email failed for signup`, ref)
    await record(sends[i].kind, ok)
  }
}
