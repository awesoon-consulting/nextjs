import { escapeHtml } from '@/src/lib/email/resend'
import { teamCopy, type TeamCopy } from './copy'
import type { Language } from './env'
import { SITE_URL, teamUrl } from './urls'

export type Rendered = { subject: string; html: string; text: string }
type Row = { value: string; label: string; path: string }
type Parts = {
  subject: string
  art?: string
  title: string
  body?: string[]
  address?: string | null
  code?: string
  rows?: Row[]
  button?: { label: string; path: string }
  why: string
  choices?: boolean
}
type TaskFact = { title: string; due_on: string | null; steps: number; steps_open: number; from: string; contact: string | null }
export type Facts = {
  first_name: string
  at: string
  time_zone: string
  person_id?: string
  invited_by?: string
  expires_at?: string
  sent_count?: number
  address?: string | null
  role?: 'owner' | 'staff' | 'subcontractor'
  new_owner?: string
  from?: string | null
  tasks?: TaskFact[] | number
  leads?: number
  addresses?: string[]
  week?: string
  minutes?: number
  count?: number
  unclaimed?: number
  invites?: number
  sent_today?: number
  daily_limit?: number
}

const INK = '#FAFAFA'
const SOFT = '#D4D4D4'
const FONT = "font-family:Inter,'Segoe UI',Arial,sans-serif"
const HEAD = "font-family:Sora,Inter,'Segoe UI',Arial,sans-serif;font-weight:600;letter-spacing:-0.02em"

function render(t: TeamCopy, language: Language, p: Parts): Rendered {
  const e = escapeHtml
  const art = p.art ? `<tr><td style="padding:0 0 24px"><img src="${SITE_URL}/images/team/mail/${p.art}.png" width="520" alt="" style="display:block;width:100%;max-width:520px;height:auto;border:0"></td></tr>` : ''
  const [name, domain] = (p.address ?? '').split('@')
  const row = (html: string, pad = 20) => `<tr><td style="padding:0 0 ${pad}px;color:${SOFT};font-size:18px;line-height:1.55">${html}</td></tr>`
  const rows = (p.rows ?? [])
    .map((r) => `<tr><td style="padding:18px 0;border-bottom:1px solid #262E3D"><a href="${teamUrl(r.path)}" style="color:${SOFT};text-decoration:none;font-size:18px"><span style="${HEAD};font-size:34px;color:${INK};padding-right:16px">${e(r.value)}</span>${e(r.label)}</a></td></tr>`)
    .join('')
  const html = `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><title>${e(p.subject)}</title></head>
<body style="margin:0;padding:0;background:#0A0A0A"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0A0A0A;${FONT}"><tr><td align="center" style="padding:20px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px"><tr><td style="background:#111827;border:1px solid #262E3D;border-radius:28px;padding:36px 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="padding:0 0 24px;${HEAD};font-size:18px;color:${INK}"><img src="${SITE_URL}/images/team/cube.png" width="32" height="32" alt="" style="vertical-align:middle;border:0;margin-right:12px">Awesoon</td></tr>
${art}<tr><td style="padding:0 0 20px;${HEAD};font-size:34px;line-height:1.15;color:${INK}">${e(p.title)}</td></tr>
${p.code ? row(`<span style="${HEAD};font-size:44px;letter-spacing:0.12em;color:${INK}">${e(p.code)}</span>`) : ''}
${(p.body ?? []).map((line) => row(e(line))).join('')}
${p.address ? row(`<span style="${HEAD};font-size:24px;color:${INK};word-break:break-all">${e(name)}<span style="color:#7D9CCB">@${e(domain)}</span></span>`) : ''}
${rows}
${p.button ? `<tr><td style="padding:12px 0 0"><a href="${teamUrl(p.button.path)}" style="display:inline-block;background:${INK};color:#0A0A0A;text-decoration:none;font-weight:600;font-size:18px;padding:17px 34px;border-radius:999px">${e(p.button.label)}</a></td></tr>` : ''}
</table></td></tr>
<tr><td style="padding:24px 32px;color:#A3A3A3;font-size:15px;line-height:1.6">${e(p.why)}${p.choices ? `<br><a href="${teamUrl('/me/emails')}" style="color:#7D9CCB">${e(t('email.choices'))}</a>` : ''}<br>Awesoon Technologies Inc., Vancouver, BC</td></tr></table></td></tr></table></body></html>`
  const text = [
    p.title,
    p.code,
    ...(p.body ?? []),
    p.address,
    ...(p.rows ?? []).map((r) => `${r.value} ${r.label}`),
    p.button && `${p.button.label}: ${teamUrl(p.button.path)}`,
    `${p.why}${p.choices ? `\n${t('email.choices')}: ${teamUrl('/me/emails')}` : ''}\nAwesoon Technologies Inc., Vancouver, BC`,
  ]
    .filter(Boolean)
    .join('\n\n')
  return { subject: p.subject, html, text }
}

export function codeEmail(language: Language, code: string): Rendered {
  const t = teamCopy(language)
  const shown = code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code.length === 8 ? `${code.slice(0, 4)} ${code.slice(4)}` : code
  return render(t, language, { subject: t('email.code.subject', { code: shown }), title: t('email.code.title'), body: [t('email.code.body')], code: shown, why: t('email.code.why') })
}

/** Null means there is nothing left to say, so nothing is sent. */
export function noticeEmail(kind: string, language: Language, f: Facts, inviteLink: string | null): Rendered | null {
  const t = teamCopy(language, f.time_zone)
  const day = (iso: string) => new Intl.DateTimeFormat(language, { weekday: 'long', month: 'long', day: 'numeric', timeZone: iso.length === 10 ? 'UTC' : f.time_zone }).format(new Date(iso))
  const time = (iso: string) => new Intl.DateTimeFormat(language, { dateStyle: 'long', timeStyle: 'short', timeZone: f.time_zone }).format(new Date(iso))
  const hours = (minutes = 0) => new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(minutes / 60)
  const work = t('email.why.work')
  const safe = t('email.why.safe')
  const from = f.from ?? 'Awesoon'
  const task = Array.isArray(f.tasks) ? f.tasks[0] : undefined
  const make = (parts: Parts) => render(t, language, parts)

  switch (kind) {
    case 'invite': {
      if (!inviteLink || !f.role) return null
      const by = f.invited_by ?? 'Awesoon'
      const v = { first: f.first_name, by }
      return make({
        subject: (f.sent_count ?? 1) > 1 ? t('email.invite.updated', v) : t(`email.invite.${f.role}.subject`, v),
        art: `invite-${f.role}`,
        title: t(`email.invite.${f.role}.title`, v),
        body: [t(`email.invite.${f.role}.body`, v), ...(f.address ? [t('email.invite.inbox', v)] : [])],
        address: f.address,
        button: { label: t(`email.invite.${f.role}.button`), path: inviteLink },
        why: t('email.why.invite', { by }),
      })
    }
    case 'invite_reminder': {
      if (!inviteLink || !f.expires_at) return null
      const v = { day: day(f.expires_at), by: f.invited_by ?? 'Awesoon' }
      return make({ subject: t('email.reminder.subject', v), art: 'waiting', title: t('email.reminder.title'), body: [t('email.reminder.body', v)], button: { label: t('email.invite.staff.button'), path: inviteLink }, why: t('email.why.invite', v) })
    }
    case 'inbox_ready':
      return make({ subject: t('email.inboxReady.subject'), art: 'mail', title: t('email.inboxReady.title'), body: [t('email.inboxReady.body')], address: f.address, button: { label: t('email.open'), path: '/inbox' }, why: work })
    case 'inbox_paused':
      return make({ subject: t('email.inboxPaused.subject'), art: 'mail-paused', title: t('email.inboxPaused.title'), body: [t('email.inboxPaused.body')], button: { label: t('email.open'), path: '' }, why: safe })
    case 'new_device':
      return make({ subject: t('email.newDevice.subject'), art: 'alert', title: t('email.newDevice.title'), body: [t('email.newDevice.body', { time: time(f.at) })], button: { label: t('email.newDevice.button'), path: '/me/sign-out' }, why: safe })
    case 'level_changed':
      if (!f.role) return null
      return make({ subject: t(`email.level.${f.role}.subject`), art: `invite-${f.role}`, title: t(`email.level.${f.role}.title`, { first: f.first_name }), body: [t(`email.level.${f.role}.body`)], button: { label: t('email.open'), path: '' }, why: safe })
    case 'access_ended':
      return make({ subject: t('email.ended.subject'), art: 'waiting', title: t('email.ended.title', { first: f.first_name }), body: [t('email.ended.body')], why: t('email.ended.why') })
    case 'owner_added':
      return make({ subject: t('email.ownerAdded.subject'), art: 'owners', title: t('email.ownerAdded.title', { name: f.new_owner ?? '' }), body: [t('email.ownerAdded.body', { time: time(f.at) })], button: { label: t('email.ownerAdded.button'), path: '/people' }, why: safe })
    case 'handed_over': {
      const count = typeof f.tasks === 'number' ? f.tasks : 0
      const rows: Row[] = [
        ...(count ? [{ value: String(count), label: t('email.handed.tasks', { count }), path: '' }] : []),
        ...(f.leads ? [{ value: String(f.leads), label: t('email.handed.leads', { count: f.leads }), path: '/leads' }] : []),
      ]
      return make({
        subject: f.from ? t('email.handed.subject', { from: f.from }) : t('email.handed.subjectInbox'),
        art: 'handed',
        title: f.from ? t('email.handed.title', { from: f.from }) : t('email.handed.subjectInbox'),
        body: f.addresses?.length ? [t('email.handed.inboxes', { list: f.addresses.join(', ') })] : [],
        rows,
        button: { label: t('email.open'), path: '' },
        why: work,
      })
    }
    case 'sending_paused':
      return make({ subject: t('email.stopped.subject'), art: 'limit', title: t('email.stopped.title'), body: [t('email.stopped.body', { sent: f.sent_today ?? 0, limit: f.daily_limit ?? 0 })], button: { label: t('email.stopped.button'), path: '/settings/sending' }, why: safe })
    case 'mail_stuck':
      return make({ subject: t('email.stuck.subject'), art: 'mail-paused', title: t('email.stuck.title'), body: [t('email.stuck.body')], button: { label: t('email.open'), path: '/settings/sending' }, why: safe })
    case 'new_mail':
      return make({ subject: t('email.newMail.subject', { count: f.count ?? 1 }), art: 'mail', title: t('email.newMail.title', { count: f.count ?? 1 }), body: [t('email.newMail.body')], button: { label: t('email.newMail.button'), path: '/inbox' }, why: work, choices: true })
    case 'task_given': {
      if (!task) return null
      const list = f.tasks as TaskFact[]
      if (list.length > 1)
        return make({ subject: t('email.task.many', { count: list.length }), art: 'task', title: t('email.task.many', { count: list.length }), body: list.map((x) => `${x.title}${x.due_on ? `. ${t('email.task.due', { day: day(x.due_on) })}` : ''}`), button: { label: t('email.task.buttonMany'), path: '' }, why: work, choices: true })
      return make({ subject: t('email.task.subject', { title: task.title }), art: 'task', title: task.title, body: [t('email.task.body', { from: task.from }) + (task.due_on ? ` ${t('email.task.due', { day: day(task.due_on) })}` : '')], button: { label: t('email.task.button'), path: '' }, why: work, choices: true })
    }
    case 'task_message':
      if (!task) return null
      return make({ subject: t('email.message.subject', { from: task.from }), art: 'mail', title: t('email.message.title', { from: task.from }), body: [t('email.message.body', { title: task.title })], button: { label: t('email.message.button'), path: '' }, why: work, choices: true })
    case 'task_due':
      if (!task) return null
      return make({ subject: t('email.due.subject', { title: task.title }), art: 'alert', title: t('email.due.title', { day: task.due_on ? day(task.due_on) : '' }), body: [t('email.due.body', { title: task.title, contact: task.contact ?? 'Awesoon' })], button: { label: t('email.task.button'), path: '' }, why: work, choices: true })
    case 'task_review':
      if (!task) return null
      return make({ subject: t('email.review.subject', { from: task.from }), art: 'done', title: t('email.review.title', { from: task.from }), body: [t('email.review.body', { title: task.title })], button: { label: t('email.review.button'), path: '' }, why: work, choices: true })
    case 'hours_reminder':
      return make({ subject: t('email.hoursReminder.subject'), art: 'hours', title: t('email.hoursReminder.title'), body: [f.minutes ? t('email.hoursReminder.body', { hours: hours(f.minutes) }) : t('email.hoursReminder.none')], button: { label: t('email.hoursReminder.button'), path: '/time' }, why: work, choices: true })
    case 'hours_approved':
      return make({ subject: t('email.hoursOk.subject', { hours: hours(f.minutes) }), art: 'hours-ok', title: t('email.hoursOk.title', { hours: hours(f.minutes) }), body: f.week ? [t('email.hoursOk.body', { day: day(f.week) })] : [], button: { label: t('email.hoursOk.button'), path: '/time' }, why: work, choices: true })
    case 'hours_question':
      return make({ subject: t('email.hoursAsk.subject', { from }), art: 'hours-ask', title: t('email.hoursAsk.title', { from }), body: f.week ? [t('email.hoursAsk.body', { day: day(f.week) })] : [], button: { label: t('email.hoursAsk.button'), path: f.week ? `/time?week=${f.week}` : '/time' }, why: work, choices: true })
    case 'lead_given':
      return make({ subject: t('email.lead.subject', { from }), art: 'task', title: t('email.lead.title'), body: [t('email.lead.body')], button: { label: t('email.lead.button'), path: '/leads' }, why: work, choices: true })
    case 'owner_morning': {
      const rows: Row[] = [
        ...(f.minutes ? [{ value: hours(f.minutes), label: t('email.morning.hours'), path: '/time/approve' }] : []),
        ...(f.unclaimed ? [{ value: String(f.unclaimed), label: t('email.morning.unclaimed', { count: f.unclaimed }), path: '/inbox' }] : []),
        ...(f.invites ? [{ value: String(f.invites), label: t('email.morning.invites', { count: f.invites }), path: '/people' }] : []),
      ]
      return make({ subject: t('email.morning.subject', { count: rows.length }), art: 'morning', title: t('email.morning.title', { count: rows.length, first: f.first_name }), rows, button: { label: t('email.open'), path: '' }, why: t('email.morning.why'), choices: true })
    }
    default:
      return null
  }
}
