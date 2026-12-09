import { isQuietHours, local, localMinutes } from './time'

export type LadderLead = {
  createdAt: Date
  status: string
  snoozedUntil: Date | null
  reminderSentAt: Date | null
  dueTodaySentAt: Date | null
}
export type LadderStep = 'reminder' | 'due_today' | null

export const REMINDER_AFTER_MS = 4 * 60 * 60 * 1000
export const DIGEST_MINUTES = 7 * 60 + 30

// Hour 4 reminder the same day, then one "due today" the next morning; after that the lead rides the digest.
// A snoozed lead stays quiet until its snooze ends, then gets one "due today".
export function ladderStep(lead: LadderLead, now: Date): LadderStep {
  if (lead.status !== 'new' || lead.dueTodaySentAt) return null
  if (isQuietHours(now)) return null
  if (lead.snoozedUntil) return now >= lead.snoozedUntil ? 'due_today' : null
  const nextDay = local(now).day > local(lead.createdAt).day
  if (nextDay) return localMinutes(now) >= DIGEST_MINUTES ? 'due_today' : null
  if (!lead.reminderSentAt && now.getTime() - lead.createdAt.getTime() >= REMINDER_AFTER_MS) return 'reminder'
  return null
}

export function digestDue(now: Date, sentToday: boolean) {
  return !sentToday && localMinutes(now) >= DIGEST_MINUTES
}
