import { escapeHtml, sendEmail } from '../email/resend'
import { BUTTONS, NOTE_BUTTONS, noteEmail } from './emails'
import { canMove, STATUS_LABEL, type LeadStatus, type NoteKind, type StoredLead } from './store'
import type { LeadDeps } from './submit'
import { addDays, formatVancouver, local, nextMorning } from './time'
import { verifyToken, type Action, type TokenClaims } from './token'

const STATUS: Partial<Record<Action, LeadStatus>> = { called: 'called', booked: 'booked', not_fit: 'not_fit' }
const NOTE: Partial<Record<Action, NoteKind>> = { note_holding: 'holding', note_tried: 'tried' }
const DATE = /^\d{4}-\d{2}-\d{2}$/

function label(action: Action) {
  return [...BUTTONS, ...NOTE_BUTTONS].find((b) => b.action === action)?.label ?? action
}

function html(title: string, body: string, status = 200) {
  const doc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${escapeHtml(title)}</title>
<style>body{margin:0;font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:17px;line-height:1.45;color:#111;background:#f5f7fa}main{max-width:520px;margin:0 auto;padding:24px 18px}h1{font-size:22px;margin:0 0 12px}button{width:100%;padding:16px;border:0;border-radius:12px;background:#0b2545;color:#fff;font-size:18px;font-weight:600}label{display:block;margin:12px 0 6px}input{width:100%;box-sizing:border-box;padding:12px;font-size:17px;border:1px solid #ccd;border-radius:10px}pre{white-space:pre-wrap;background:#fff;border:1px solid #dde;border-radius:10px;padding:12px;font:inherit}.muted{color:#556}</style></head><body><main><h1>${escapeHtml(title)}</h1>${body}</main></body></html>`
  return new Response(doc, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
    },
  })
}

const p = (text: string, cls = '') => `<p${cls ? ` class="${cls}"` : ''}>${escapeHtml(text)}</p>`

function form(token: string, button: string, extra = '') {
  return `<form method="post">${extra}<input type="hidden" name="t" value="${escapeHtml(token)}"><button type="submit">${escapeHtml(button)}</button></form>`
}

function who(lead: StoredLead) {
  return `${lead.name}, ${lead.company}`
}

type Checked = { ok: true; claims: TokenClaims; token: string } | { ok: false; response: Response }

async function check(token: string | null, deps: LeadDeps): Promise<Checked> {
  if (!deps.env.secret) return { ok: false, response: html('Links are not set up', p('LEAD_ACTION_SECRET is not set on the server.'), 503) }
  if (!deps.store) return { ok: false, response: html('Try again in a minute', p('The database is not reachable right now. Nothing was changed.'), 503) }
  const verified = verifyToken(deps.env.secret, token ?? '', deps.now())
  if (!verified.ok) {
    return verified.reason === 'expired'
      ? { ok: false, response: html('This link has expired', p('Use the buttons in your latest alert or daily digest.'), 410) }
      : { ok: false, response: html('This link is not valid', p('Use the buttons in your latest alert or daily digest.'), 400) }
  }
  return { ok: true, claims: verified.claims, token: token! }
}

function usedPage(at: Date) {
  return html('Already done', p(`This button was used on ${formatVancouver(at)} (Vancouver). Each button works once. Nothing else changed.`), 409)
}

export async function handleActionPage(request: Request, deps: LeadDeps): Promise<Response> {
  const checked = await check(new URL(request.url).searchParams.get('t'), deps)
  if (!checked.ok) return checked.response
  const { claims, token } = checked
  const store = deps.store!
  const usedAt = await store.tokenUsedAt(claims.nonce)
  if (usedAt) return usedPage(usedAt)

  if (claims.action === 'away_on') {
    const today = local(deps.now()).day
    const field = `<label for="until">Back on (optional)</label><input id="until" name="until" type="date" min="${today}" max="${addDays(today, 120)}">`
    return html('Turn the away line on?', p('The contact page and the form will say replies may take a little longer, and that you still read every request.') + form(token, 'Turn the away line on', field))
  }
  if (claims.action === 'away_off') return html('Turn the away line off?', p('The contact page goes back to the normal reply line.') + form(token, 'Turn the away line off'))

  const lead = await store.getLead(claims.leadId!)
  if (!lead) return html('Lead not found', p('This lead no longer exists.'), 404)

  const note = NOTE[claims.action]
  if (note) {
    const sentAt = note === 'holding' ? lead.follow.holdingNoteSentAt : lead.follow.triedNoteSentAt
    if (lead.status === 'not_fit') return html('No note for this lead', p(`${who(lead)} is marked not a fit, so no notes go out.`), 409)
    if (sentAt) return html('Already sent', p(`This note went to ${lead.email} on ${formatVancouver(sentAt)} (Vancouver). Each note goes once.`), 409)
    const away = await store.getAway()
    const email = noteEmail(deps.env, lead, note, away)
    return html(
      `Send this note to ${lead.name}?`,
      p(`To: ${lead.email}. From you, and replies come to your inbox.`, 'muted') + `<pre>${escapeHtml(`${email.subject}\n\n${email.text}`)}</pre>` + form(token, 'Send this note'),
    )
  }
  if (claims.action === 'snooze') {
    return html(`Snooze ${lead.name}?`, p(`No reminders for ${who(lead)} until 7:30 tomorrow morning. The lead stays in the daily digest.`) + form(token, 'Snooze'))
  }
  const target = STATUS[claims.action]!
  if (!canMove(lead.status, target)) return html('Already further along', p(`${who(lead)} is already marked ${STATUS_LABEL[lead.status]}. Nothing to change.`), 409)
  return html(
    `${label(claims.action)}?`,
    p(`${who(lead)} (${lead.email}). Now: ${STATUS_LABEL[lead.status]}. Reminders stop once you confirm.`) + form(token, `Confirm: ${label(claims.action)}`),
  )
}

export async function handleActionSubmit(request: Request, deps: LeadDeps): Promise<Response> {
  let fields: URLSearchParams
  try {
    fields = new URLSearchParams(await request.text())
  } catch {
    return html('This link is not valid', p('Use the buttons in your latest alert or daily digest.'), 400)
  }
  const checked = await check(fields.get('t'), deps)
  if (!checked.ok) return checked.response
  const { claims } = checked
  const store = deps.store!
  const now = deps.now()
  const used = async () => usedPage((await store.tokenUsedAt(claims.nonce)) ?? now)

  if (claims.action === 'away_on' || claims.action === 'away_off') {
    const today = local(now).day
    const until = fields.get('until') || null
    if (until && (!DATE.test(until) || until < today || until > addDays(today, 120))) {
      return html('Check the date', p('Pick a return date between today and 120 days from now, or leave it empty.'), 400)
    }
    const on = claims.action === 'away_on'
    const result = await store.tapAway(claims.nonce, claims.action, { on, until: on ? until : null })
    if (result === 'used') return used()
    return html('Done', p(on ? `The away line is on${until ? ` until ${until}` : ''}.` : 'The away line is off.'))
  }

  const leadId = claims.leadId!
  const status = STATUS[claims.action]
  if (status) {
    const result = await store.tapStatus(claims.nonce, leadId, claims.action, status)
    if (result === 'used') return used()
    if (result === 'missing') return html('Lead not found', p('This lead no longer exists.'), 404)
    if (result === 'stale') return html('Already further along', p('This lead is already marked further along. Nothing changed.'), 409)
    return html('Done', p(`Marked: ${label(claims.action)}.${status === 'booked' ? ' The daily digest tracks the health check.' : ''}`))
  }

  if (claims.action === 'snooze') {
    const until = nextMorning(now)
    const result = await store.tapSnooze(claims.nonce, leadId, until)
    if (result === 'used') return used()
    if (result === 'missing') return html('Lead not found', p('This lead no longer exists.'), 404)
    return html('Snoozed', p(`No reminders until ${formatVancouver(until)} (Vancouver).`))
  }

  const note = NOTE[claims.action]!
  if (!deps.env.resendKey) return html('Email is not set up', p('RESEND_API_KEY is not set on the server. Nothing was sent.'), 503)
  const tap = await store.tapNote(claims.nonce, leadId, note)
  if (tap.result !== 'ok') {
    if (tap.result === 'used') return used()
    if (tap.result === 'missing') return html('Lead not found', p('This lead no longer exists.'), 404)
    return html('Not sent', p('This note was already sent, or the lead is marked not a fit.'), 409)
  }

  const email = noteEmail(deps.env, tap.lead, note, await store.getAway())
  const sent = await sendEmail(
    deps.env.resendKey,
    { from: deps.env.noteFrom, to: tap.lead.email, replyTo: deps.env.replyTo, subject: email.subject, text: email.text, idempotencyKey: `lead-note-${note}-${leadId}` },
    deps.fetch,
  )
  try {
    await store.logEvent({ kind: `note_${note}`, ok: sent.ok, leadId, detail: sent.ok ? null : sent.error })
  } catch (err) {
    console.error('lead note log failed:', err instanceof Error ? err.message : 'unknown error')
  }
  if (!sent.ok && sent.definite) {
    await store.releaseNote(claims.nonce, leadId, note)
    return html('The note did not send', p('The email service refused it, so nothing went to the lead. Open the same button again in a minute to retry.'), 502)
  }
  if (!sent.ok) {
    return html(
      'Not sure the note went out',
      p(`The email service did not answer in time, so the note may or may not have reached ${tap.lead.email}. It stays marked as sent so it can never go twice. If you do not hear back, write to them yourself.`),
      504,
    )
  }
  return html('Sent', p(`Your note went to ${tap.lead.email}. Replies come to your inbox.`))
}
