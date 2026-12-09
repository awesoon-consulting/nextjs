import type { LeadFormData } from '@/src/lib/sheets'
import { BUDGETS, COMPANY_SIZES, HONEYPOT_FIELD, INDUSTRIES, LEAD_LOCALES, MAX_LENGTH, PROBLEMS, TIMELINES, type LeadLocale } from './options'

export type Brief = Record<string, string>
export type Lead = LeadFormData & { locale: LeadLocale; brief?: Brief }
export type ParsedLead = { kind: 'ok'; lead: Lead } | { kind: 'invalid'; errors: string[] } | { kind: 'bot' }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g
const TRACKING = ['sourceUrl', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'landing_page', 'referrer'] as const

function values(list: readonly { value: string }[]) {
  return new Set(list.map((o) => o.value))
}
const ALLOWED = {
  industry: values(INDUSTRIES),
  companySize: values(COMPANY_SIZES),
  problems: values(PROBLEMS),
  timeline: values(TIMELINES),
  budget: values(BUDGETS),
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.replace(CONTROL, '').trim() : ''
}

const BRIEF_KEY = /^[A-Za-z]{1,24}$/

// The assistant chat the visitor chose to send: a few short answers, kept as plain text.
function parseBrief(value: unknown): Brief | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([k, v]) => BRIEF_KEY.test(k) && typeof v === 'string')
    .map(([k, v]) => [k, text(v).slice(0, MAX_LENGTH.briefValue)] as const)
    .filter(([, v]) => v !== '')
    .slice(0, 12)
  return entries.length ? Object.fromEntries(entries) : undefined
}

export function parseLead(body: unknown, now = new Date()): ParsedLead {
  if (!body || typeof body !== 'object') return { kind: 'invalid', errors: ['invalid body'] }
  const b = body as Record<string, unknown>
  if (text(b[HONEYPOT_FIELD]) !== '') return { kind: 'bot' }

  const errors: string[] = []
  const field = (key: 'name' | 'company' | 'email' | 'phone' | 'otherProblem' | 'message', required: boolean) => {
    const v = text(b[key])
    if (required && !v) errors.push(`${key} is required`)
    if (v.length > MAX_LENGTH[key]) errors.push(`${key} is too long`)
    return v
  }
  const pick = (key: 'industry' | 'companySize' | 'timeline' | 'budget') => {
    const v = text(b[key])
    if (!ALLOWED[key].has(v)) errors.push(`${key} is invalid`)
    return v
  }

  const name = field('name', true)
  const company = field('company', true)
  const email = field('email', true).toLowerCase()
  if (email && !EMAIL.test(email)) errors.push('email is invalid')
  const phone = field('phone', false)
  const otherProblem = field('otherProblem', false)
  const message = field('message', false)
  const industry = pick('industry')
  const companySize = pick('companySize')
  const timeline = pick('timeline')
  const budget = pick('budget')

  const rawProblems = Array.isArray(b.problems) ? b.problems : []
  const problems = [...new Set(rawProblems.filter((p): p is string => typeof p === 'string' && ALLOWED.problems.has(p)))]
  if (rawProblems.length > PROBLEMS.length || problems.length !== rawProblems.length) errors.push('problems are invalid')
  if (problems.length === 0 && !otherProblem) errors.push('at least one problem is required')

  if (errors.length > 0) return { kind: 'invalid', errors }

  const locale = (LEAD_LOCALES as readonly string[]).includes(text(b.locale)) ? (text(b.locale) as LeadLocale) : 'en'
  const submitted = typeof b.submittedAt === 'string' ? Date.parse(b.submittedAt) : NaN
  const submittedAt = Number.isNaN(submitted) || Math.abs(submitted - now.getTime()) > 86_400_000 ? now : new Date(submitted)

  const lead: Lead = {
    name,
    company,
    email,
    phone: phone || undefined,
    industry,
    companySize,
    problems,
    otherProblem: otherProblem || undefined,
    timeline,
    budget,
    message: message || undefined,
    locale,
    submittedAt: submittedAt.toISOString(),
  }
  const brief = parseBrief(b.brief)
  if (brief) lead.brief = brief
  for (const key of TRACKING) {
    const v = text(b[key]).slice(0, MAX_LENGTH.tracking)
    if (v) lead[key] = v
  }
  return { kind: 'ok', lead }
}
