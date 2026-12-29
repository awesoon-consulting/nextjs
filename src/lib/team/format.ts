import type { Language } from './env'

const DAY = 86400000
const at = (iso: string) => new Date(`${iso}T00:00:00Z`)
const show = (language: Language, date: Date, options: Intl.DateTimeFormatOptions, timeZone = 'UTC') => new Intl.DateTimeFormat(language, { ...options, timeZone }).format(date)

/** Plain dates are kept as YYYY-MM-DD, so a day never moves with the time zone. */
export const today = (timeZone: string, now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
export const addDays = (iso: string, days: number) => new Date(at(iso).getTime() + days * DAY).toISOString().slice(0, 10)
export const mondayOf = (iso: string) => addDays(iso, -((at(iso).getUTCDay() + 6) % 7))
export const daysBetween = (from: string, to: string) => Math.round((at(to).getTime() - at(from).getTime()) / DAY)
export const dayName = (language: Language, iso: string) => show(language, at(iso), { weekday: 'long' })
export const longDay = (language: Language, iso: string) => show(language, at(iso), { month: 'long', day: 'numeric' })
export const moment = (language: Language, date: Date, timeZone: string) => show(language, date, { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }, timeZone)
export const hoursOf = (language: Language, minutes: number) => new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(minutes / 60)

type Say = (key: 'due.late' | 'due.today' | 'due.tomorrow' | 'due.on', values?: Record<string, string | number>) => string

export function dueLabel(t: Say, language: Language, due: string | null, now: string) {
  if (!due) return null
  const days = daysBetween(now, due)
  if (days < 0) return { text: t('due.late', { count: -days }), urgent: true }
  if (days === 0) return { text: t('due.today'), urgent: true }
  if (days === 1) return { text: t('due.tomorrow'), urgent: true }
  return { text: t('due.on', { day: days < 7 ? dayName(language, due) : longDay(language, due) }), urgent: false }
}

/** Quotes every cell, and disarms text a spreadsheet would run as a formula. */
export const csv = (rows: (string | number | null)[][]) =>
  `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`).join(',')).join('\r\n')}\r\n`

/** A time for today, a weekday for this week, a date before that. */
export function shortTime(language: Language, date: Date, timeZone: string, now = new Date()) {
  const days = daysBetween(today(timeZone, date), today(timeZone, now))
  return show(language, date, days < 1 ? { hour: 'numeric', minute: '2-digit' } : days < 7 ? { weekday: 'long' } : { month: 'short', day: 'numeric', ...(days > 300 ? { year: 'numeric' } : {}) }, timeZone)
}

export const fileSize = (language: Language, bytes: number) =>
  new Intl.NumberFormat(language, bytes < 1e6 ? { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 0 } : { style: 'unit', unit: 'megabyte', maximumFractionDigits: 1 }).format(bytes < 1e6 ? Math.max(1, bytes / 1000) : bytes / 1e6)
