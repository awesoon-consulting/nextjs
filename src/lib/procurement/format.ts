export function fmt(s: string, vars: Record<string, string | number> = {}) {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
}

export function money(locale: string, value: number | null, currency: string, compact = false) {
  if (value === null) return null
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: compact && value >= 1000 ? 1 : 0,
    notation: compact ? 'compact' : 'standard',
  }).format(value)
}

export function date(locale: string, d: string | null) {
  if (!d) return null
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(d))
}

// Feeds append officer notes after a literal "\N" (with names and dates); only the notice title before it is shown.
export function cleanTitle(s: string) {
  return s.split(/\\N|\n/)[0].replace(/\s+/g, ' ').trim()
}

const SMALL = new Set(['of', 'and', 'the', 'for', 'in', 'on', 'to', 'at', 'by', 'a', 'an'])

// Some feeds send buyer names in capitals; show them in title case, keeping short acronyms and dotted ones.
export function displayName(s: string) {
  if (/[a-z]/.test(s)) return s
  return s
    .toLowerCase()
    .split(' ')
    .map((w, i) => {
      const up = w.toUpperCase()
      if (w.includes('.') || /^\(.*\)$/.test(w) || (/^[a-z]{2,3}$/.test(w) && !SMALL.has(w) && !/[aeiou]/.test(w))) return up
      if (i > 0 && SMALL.has(w)) return w
      return w.charAt(0).toUpperCase() + w.slice(1)
    })
    .join(' ')
}
