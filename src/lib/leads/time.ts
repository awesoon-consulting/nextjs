export const TIME_ZONE = 'America/Vancouver'

const parts = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function local(date: Date) {
  const p = Object.fromEntries(parts.formatToParts(date).map((x) => [x.type, x.value]))
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), minute: Number(p.minute) }
}

export function localMinutes(date: Date) {
  const { hour, minute } = local(date)
  return hour * 60 + minute
}

export function isQuietHours(date: Date) {
  const { hour } = local(date)
  return hour >= 21 || hour < 7
}

// The UTC instant of a wall-clock time in Vancouver; two passes settle the offset across a DST change.
export function vancouverTime(day: string, hour: number, minute: number): Date {
  const [y, m, d] = day.split('-').map(Number)
  const wall = Date.UTC(y, m - 1, d, hour, minute)
  let guess = wall
  for (let i = 0; i < 2; i++) {
    const l = local(new Date(guess))
    const [ly, lm, ld] = l.day.split('-').map(Number)
    const shown = Date.UTC(ly, lm - 1, ld, l.hour, l.minute)
    guess += wall - shown
  }
  return new Date(guess)
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

export function nextMorning(now: Date): Date {
  return vancouverTime(addDays(local(now).day, 1), 7, 30)
}

export function formatVancouver(date: Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function age(from: Date, now: Date) {
  const minutes = Math.max(0, Math.round((now.getTime() - from.getTime()) / 60000))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.round(minutes / 60)
  return hours < 48 ? `${hours} h` : `${Math.round(hours / 24)} days`
}
