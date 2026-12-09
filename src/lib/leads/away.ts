export type Away = { on: boolean; until: string | null }

export function awayActive(away: Away, today: string) {
  return away.on && (!away.until || away.until >= today)
}

export function awayDate(until: string, locale: string) {
  const [y, m, d] = until.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
}
