import en from '../../../messages/en.json'
import es from '../../../messages/es.json'
import fr from '../../../messages/fr.json'
import { escapeHtml } from '../email/resend'
import { awayActive, awayDate, type Away } from './away'
import type { LeadEnv } from './env'
import { BUDGETS, COMPANY_SIZES, INDUSTRIES, PROBLEMS, TIMELINES } from './options'
import type { DigestData, NoteKind, StoredLead } from './store'
import { age, formatVancouver } from './time'
import { signToken, type Action, type LeadAction } from './token'
import type { Lead } from './validate'

export type Composed = { subject: string; text: string; html: string }
type Button = { label: string; url: string }

const NOTES = { en: en.leadActions.notes, fr: fr.leadActions.notes, es: es.leadActions.notes }
const LABELS = en.contact

export const BUTTONS: { action: LeadAction; label: string }[] = [
  { action: 'called', label: 'I called them' },
  { action: 'booked', label: 'Call booked' },
  { action: 'not_fit', label: 'Not a fit' },
  { action: 'snooze', label: 'Snooze to 7:30 tomorrow' },
]
export const NOTE_BUTTONS: { action: LeadAction; label: string }[] = [
  { action: 'note_holding', label: 'Send my holding note' },
  { action: 'note_tried', label: 'Send "tried to reach you"' },
]

function label(list: readonly { value: string; labelKey: string }[], group: Record<string, string>, value: string) {
  const key = list.find((o) => o.value === value)?.labelKey
  return (key && group[key]) || value
}

export function actionUrl(env: LeadEnv, leadId: number | null, action: Action, now: Date): string | null {
  if (!env.secret) return null
  return `${env.siteUrl}/api/leads/action?t=${signToken(env.secret, leadId, action, now)}`
}

function buttons(env: LeadEnv, leadId: number, list: typeof BUTTONS, now: Date): Button[] {
  return list.flatMap((b) => {
    const url = actionUrl(env, leadId, b.action, now)
    return url ? [{ label: b.label, url }] : []
  })
}

function leadRows(lead: Lead, receivedAt: Date | null, now: Date): [string, string][] {
  const rows: [string, string | undefined][] = [
    ['Name', lead.name],
    ['Company', lead.company],
    ['Email', lead.email],
    ['Phone', lead.phone],
    ['Industry', label(INDUSTRIES, LABELS.industries, lead.industry)],
    ['Size', label(COMPANY_SIZES, LABELS.companySizes, lead.companySize)],
    ['Challenges', lead.problems.map((p) => label(PROBLEMS, LABELS.problems, p)).join('; ') || undefined],
    ['In their words', lead.otherProblem],
    ['Timeline', label(TIMELINES, LABELS.timelines, lead.timeline)],
    ['Budget', label(BUDGETS, LABELS.budgets, lead.budget)],
    ['Message', lead.message],
    ['Language', lead.locale],
    ['Source page', lead.sourceUrl],
    ['Campaign', [lead.utm_source, lead.utm_medium, lead.utm_campaign, lead.utm_term, lead.utm_content].filter(Boolean).join(' / ') || undefined],
    ['Landing page', lead.landing_page],
    ['Referrer', lead.referrer],
    ['Assistant chat', lead.brief ? Object.entries(lead.brief).map(([k, v]) => `${k}: ${v}`).join('\n') : undefined],
    ['Received', receivedAt ? `${formatVancouver(receivedAt)} Vancouver (${age(receivedAt, now)} ago)` : undefined],
  ]
  return rows.filter((r): r is [string, string] => Boolean(r[1]))
}

function rowsHtml(rows: [string, string][]) {
  return rows
    .map(([k, v]) => {
      let value = escapeHtml(v).replace(/\n/g, '<br>')
      if (k === 'Email') value = `<a href="mailto:${escapeHtml(v)}">${value}</a>`
      if (k === 'Phone') value = `<a href="tel:${escapeHtml(v.replace(/[^\d+]/g, ''))}">${value}</a>`
      return `<tr><td style="padding:4px 12px 4px 0;color:#667;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:4px 0">${value}</td></tr>`
    })
    .join('')
}

function buttonsHtml(list: Button[], primary = true) {
  return list
    .map(
      (b) =>
        `<a href="${escapeHtml(b.url)}" style="display:inline-block;margin:0 8px 10px 0;padding:12px 16px;border-radius:10px;text-decoration:none;font-weight:600;${
          primary ? 'background:#0b2545;color:#fff' : 'background:#eef2f7;color:#0b2545'
        }">${escapeHtml(b.label)}</a>`,
    )
    .join('')
}

function page(body: string) {
  return `<!doctype html><html><body style="margin:0;padding:16px;font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:16px;line-height:1.45;color:#111">${body}</body></html>`
}

function buttonsText(list: Button[]) {
  return list.map((b) => `${b.label}: ${b.url}`).join('\n')
}

const NO_SECRET = 'Action links are off because LEAD_ACTION_SECRET is not set.'

const SHORT = new Set(['Name', 'Company', 'Email', 'Phone', 'Received'])

// The digest repeats only what Ray needs to call; the full record stays in the first alert.
function leadBlock(env: LeadEnv, lead: StoredLead, now: Date, short = false) {
  const rows = leadRows(lead, lead.createdAt, now).filter(([k]) => !short || SHORT.has(k))
  const main = buttons(env, lead.id, BUTTONS, now)
  const notes = lead.status === 'not_fit' ? [] : buttons(env, lead.id, NOTE_BUTTONS, now)
  const text = [rows.map(([k, v]) => `${k}: ${v}`).join('\n'), '', main.length ? buttonsText([...main, ...notes]) : NO_SECRET].join('\n')
  const html = `<table style="border-collapse:collapse;margin-bottom:16px">${rowsHtml(rows)}</table>${
    main.length ? `${buttonsHtml(main)}<div style="margin-top:6px">${buttonsHtml(notes, false)}</div>` : `<p>${NO_SECRET}</p>`
  }`
  return { text, html }
}

export function alertEmail(env: LeadEnv, lead: StoredLead, now: Date): Composed {
  const block = leadBlock(env, lead, now)
  const intro = 'A new request came in through the site. Tap one button when you have acted, so the reminders stop.'
  return {
    subject: `New lead: ${lead.name}, ${lead.company}`,
    text: `${intro}\n\n${block.text}`,
    html: page(`<p>${intro}</p>${block.html}`),
  }
}

export function stepEmail(env: LeadEnv, lead: StoredLead, step: 'reminder' | 'due_today', now: Date): Composed {
  const intro =
    step === 'reminder'
      ? `Reminder: ${lead.name} at ${lead.company} has waited ${age(lead.createdAt, now)} and is not marked as called yet.`
      : `Due today: ${lead.name} at ${lead.company} was promised a reply within 1 business day.`
  const block = leadBlock(env, lead, now)
  return {
    subject: step === 'reminder' ? `Reminder: call ${lead.name}, ${lead.company}` : `Due today: ${lead.name}, ${lead.company}`,
    text: `${intro}\n\n${block.text}`,
    html: page(`<p><strong>${escapeHtml(intro)}</strong></p>${block.html}`),
  }
}

export function groupedEmail(env: LeadEnv, leads: StoredLead[], now: Date): Composed {
  const intro = `${leads.length} more ${leads.length === 1 ? 'lead' : 'leads'} came in after today's alert limit. Each one is saved. Details and buttons are below and in tomorrow's digest.`
  const blocks = leads.map((l) => leadBlock(env, l, now))
  return {
    subject: `${leads.length} more ${leads.length === 1 ? 'lead' : 'leads'} waiting`,
    text: [intro, ...blocks.map((b) => b.text)].join('\n\n----\n\n'),
    html: page(`<p>${escapeHtml(intro)}</p>${blocks.map((b) => b.html).join('<hr style="border:0;border-top:1px solid #dde">')}`),
  }
}

export function unsavedEmail(lead: Lead, error: string, now: Date): Composed {
  const rows = leadRows(lead, now, now)
  const intro = `UNSAVED lead. The database did not take this request (${error}), so this email is the only copy. The visitor was told you have it by email. Reply to them directly.`
  return {
    subject: `UNSAVED lead: ${lead.name}, ${lead.company}`,
    text: `${intro}\n\n${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}`,
    html: page(`<p><strong>${escapeHtml(intro)}</strong></p><table style="border-collapse:collapse">${rowsHtml(rows)}</table>`),
  }
}

function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m)
}

export function noteEmail(env: LeadEnv, lead: Lead, note: NoteKind, away: Away): { subject: string; text: string } {
  const copy = NOTES[lead.locale]
  const values = { firstName: lead.name.split(/\s+/)[0], address: env.senderAddress, email: env.replyTo }
  const parts = [fill(copy[note].body, values)]
  if (note === 'holding' && away.on && away.until) parts.push(fill(copy.holding.away, { date: awayDate(away.until, lead.locale) }))
  parts.push(fill(copy.signature, values), copy.stop)
  return { subject: copy[note].subject, text: parts.join('\n\n') }
}

function section(title: string, lines: string[], empty: string) {
  return { title, lines: lines.length ? lines : [empty] }
}

export function digestEmail(env: LeadEnv, data: DigestData, away: Away, today: string, now: Date): Composed {
  const ingestLines = [
    ...data.ingestFailed.map((f) => `${f.source} failed ${age(f.startedAt, now)} ago${f.error ? `: ${f.error.slice(0, 160)}` : ''}`),
    ...data.ingestRepeat.map((s) => `${s}: failed twice in a row`),
  ]
  const problems = data.events
    .filter((e) => !e.ok)
    .map((e) => `${e.count} x ${e.kind.replace(/_/g, ' ')}${e.kind === 'rate_limited' || e.kind.endsWith('_capped') || e.kind === 'lead_held' ? '' : ' failed'}`)
  const waiting = [...data.unalerted, ...data.open.filter((l) => !data.unalerted.some((u) => u.id === l.id))]
  const hidden = Math.max(0, data.openTotal - waiting.length)
  const sections = [
    section(
      'Waiting for your call (newest first)',
      [
        ...waiting.map(
        (l) =>
          `${l.name}, ${l.company}: ${age(l.createdAt, now)} old${l.follow.snoozeCount ? `, snoozed ${l.follow.snoozeCount}x` : ''}${
            l.follow.alertSentAt ? '' : ', alert not sent yet'
          }`,
        ),
        ...(hidden ? [`${hidden} older ones not shown here`] : []),
      ],
      'Nobody is waiting.',
    ),
    section(
      'Calls booked (health check due within 2 business days)',
      data.booked.map((l) => `${l.name}, ${l.company}: booked ${l.follow.statusChangedAt ? age(l.follow.statusChangedAt, now) : ''} ago`),
      'None.',
    ),
    section('Waitlists, last 24 hours', data.waitlists.map((w) => `${w.name}: ${w.signups} signups, ${w.confirmed} confirmed`), 'No waitlist tables found.'),
    section('Problems, last 24 hours', problems, 'None.'),
    section('Data ingest', ingestLines, 'All runs OK.'),
  ]
  const active = awayActive(away, today)
  const awayState = active ? `Away line is ON${away.until ? ` until ${away.until}` : ''}.` : 'Away line is off.'
  const awayLink = actionUrl(env, null, active ? 'away_off' : 'away_on', now)
  const awayButton: Button[] = awayLink ? [{ label: active ? 'Turn the away line off' : 'Turn the away line on', url: awayLink }] : []
  const leadBlocks = waiting.map((l) => leadBlock(env, l, now, true))

  const summary = `${data.openTotal} waiting, ${data.booked.length} booked, ${data.mailsToday} emails sent today. ${awayState}`
  const text = [
    summary,
    ...sections.map((s) => `${s.title}\n${s.lines.map((l) => `- ${l}`).join('\n')}`),
    awayButton.length ? buttonsText(awayButton) : NO_SECRET,
    ...leadBlocks.map((b) => b.text),
  ].join('\n\n')
  const html = page(
    `<p><strong>${escapeHtml(summary)}</strong></p>${sections
      .map((s) => `<h3 style="margin:18px 0 6px">${escapeHtml(s.title)}</h3><ul style="margin:0;padding-left:20px">${s.lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`)
      .join('')}<p style="margin-top:18px">${escapeHtml(awayState)}</p>${buttonsHtml(awayButton, false)}${leadBlocks
      .map((b) => `<hr style="border:0;border-top:1px solid #dde;margin:18px 0">${b.html}`)
      .join('')}`,
  )
  return { subject: `Daily leads digest: ${data.openTotal} waiting`, text, html }
}
