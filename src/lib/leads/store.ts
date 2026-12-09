import postgres from 'postgres'
import { databaseUrl } from '@/src/lib/ingest/db/client'
import type { Away } from './away'
import type { LeadLocale } from './options'
import { ALERT_MAX_ATTEMPTS } from './quota'
import type { Action } from './token'
import type { Lead } from './validate'

export type LeadStatus = 'new' | 'called' | 'booked' | 'not_fit'
export type NoteKind = 'holding' | 'tried'
export type Follow = {
  alertSentAt: Date | null
  alertAttempts: number
  alertHeld: boolean
  groupedAt: Date | null
  reminderSentAt: Date | null
  dueTodaySentAt: Date | null
  snoozedUntil: Date | null
  snoozeCount: number
  holdingNoteSentAt: Date | null
  triedNoteSentAt: Date | null
  statusChangedAt: Date | null
}
export type StoredLead = Lead & { id: number; createdAt: Date; status: LeadStatus; follow: Follow }
export type TapResult = 'ok' | 'used' | 'missing'
export type StatusTap = TapResult | 'stale'

export const STATUS_LABEL: Record<LeadStatus, string> = { new: 'new', called: 'called', booked: 'call booked', not_fit: 'not a fit' }
const STATUS_RANK: Record<LeadStatus, number> = { new: 0, called: 1, booked: 2, not_fit: 3 }

// Status only moves forward, so a tap on an old reminder can never reopen a closed lead.
export function canMove(from: LeadStatus, to: LeadStatus) {
  return STATUS_RANK[to] > STATUS_RANK[from]
}
export type NoteTap = { result: 'ok'; lead: StoredLead } | { result: 'used' | 'missing' | 'blocked' }
export type EventInput = { kind: string; ok: boolean; leadId?: number | null; ref?: string | null; detail?: string | null }
export type AlertOutcome = { sent: true } | { sent: false; error: string } | { held: true }
export type DigestData = {
  open: StoredLead[]
  openTotal: number
  booked: StoredLead[]
  unalerted: StoredLead[]
  events: { kind: string; ok: boolean; count: number }[]
  waitlists: { name: string; signups: number; confirmed: number }[]
  ingestFailed: { source: string; error: string | null; startedAt: Date }[]
  ingestRepeat: string[]
  mailsToday: number
}

export interface LeadStore {
  rateHit(key: string, limit: number): Promise<boolean>
  saveLead(lead: Lead, meta: { ipHash: string | null; userAgent: string | null }): Promise<number | null>
  getLead(id: number): Promise<StoredLead | null>
  mailsToday(kinds: readonly string[]): Promise<number>
  lastEventAt(kind: string): Promise<Date | null>
  eventToday(kind: string): Promise<boolean>
  logEvent(event: EventInput): Promise<void>
  markAlert(leadId: number, outcome: AlertOutcome): Promise<void>
  tokenUsedAt(nonce: string): Promise<Date | null>
  tapStatus(nonce: string, leadId: number, action: Action, status: LeadStatus): Promise<StatusTap>
  tapSnooze(nonce: string, leadId: number, until: Date): Promise<TapResult>
  tapNote(nonce: string, leadId: number, note: NoteKind): Promise<NoteTap>
  releaseNote(nonce: string, leadId: number, note: NoteKind): Promise<void>
  tapAway(nonce: string, action: Action, away: Away): Promise<TapResult>
  getAway(): Promise<Away>
  claimTick(): Promise<boolean>
  releaseTick(): Promise<void>
  backfillFollowups(): Promise<number>
  unalerted(): Promise<StoredLead[]>
  heldUngrouped(): Promise<StoredLead[]>
  markGrouped(ids: number[]): Promise<void>
  openLeads(): Promise<StoredLead[]>
  markStep(leadId: number, step: 'reminder' | 'due_today'): Promise<void>
  failStuckRuns(): Promise<string[]>
  digestData(): Promise<DigestData>
  cleanup(): Promise<void>
}

type Row = Record<string, unknown>
type Sql = postgres.Sql | postgres.TransactionSql

const date = (v: unknown) => (v == null ? null : new Date(v as string))
const opt = (v: unknown) => (v == null ? undefined : String(v))

function toLead(r: Row): StoredLead {
  return {
    id: Number(r.id),
    createdAt: new Date(r.created_at as string),
    status: r.status as LeadStatus,
    submittedAt: new Date(r.submitted_at as string).toISOString(),
    name: String(r.name),
    company: String(r.company),
    email: String(r.email),
    phone: opt(r.phone),
    industry: String(r.industry),
    companySize: String(r.company_size),
    problems: (r.problems as string[]) ?? [],
    otherProblem: opt(r.other_problem),
    timeline: String(r.timeline),
    budget: String(r.budget),
    message: opt(r.message),
    locale: (['en', 'fr', 'es'].includes(String(r.locale)) ? r.locale : 'en') as LeadLocale,
    sourceUrl: opt(r.source_url),
    utm_source: opt(r.utm_source),
    utm_medium: opt(r.utm_medium),
    utm_campaign: opt(r.utm_campaign),
    utm_term: opt(r.utm_term),
    utm_content: opt(r.utm_content),
    landing_page: opt(r.landing_page),
    referrer: opt(r.referrer),
    ...(r.brief ? { brief: r.brief as Record<string, string> } : {}),
    follow: {
      alertSentAt: date(r.alert_sent_at),
      alertAttempts: Number(r.alert_attempts ?? 0),
      alertHeld: Boolean(r.alert_held),
      groupedAt: date(r.grouped_at),
      reminderSentAt: date(r.reminder_sent_at),
      dueTodaySentAt: date(r.due_today_sent_at),
      snoozedUntil: date(r.snoozed_until),
      snoozeCount: Number(r.snooze_count ?? 0),
      holdingNoteSentAt: date(r.holding_note_sent_at),
      triedNoteSentAt: date(r.tried_note_sent_at),
      statusChangedAt: date(r.status_changed_at),
    },
  }
}

const LEAD_COLUMNS = `l.id, l.created_at, l.submitted_at, l.name, l.company, l.email, l.phone, l.industry, l.company_size, l.problems,
  l.other_problem, l.timeline, l.budget, l.message, l.locale, l.source_url, l.utm_source, l.utm_medium, l.utm_campaign, l.utm_term,
  l.utm_content, l.landing_page, l.referrer, l.brief, l.status, f.alert_sent_at, f.alert_attempts, f.alert_held, f.grouped_at, f.reminder_sent_at,
  f.due_today_sent_at, f.snoozed_until, f.snooze_count, f.holding_note_sent_at, f.tried_note_sent_at, f.status_changed_at`

let client: postgres.Sql | null = null

function connection(): postgres.Sql | null {
  const url = databaseUrl()
  if (!url) return null
  // Supabase's transaction pooler: one connection, no prepared statements, and a short connect timeout so a dead database fails fast.
  client ??= postgres(url, { max: 1, max_pipeline: 1, prepare: false, ssl: 'require', connect_timeout: 5, idle_timeout: 20 })
  return client
}

export function createLeadStore(sql: postgres.Sql | null = connection()): LeadStore | null {
  if (!sql) return null
  const db = sql

  // SET LOCAL works through the transaction pooler, where startup parameters are dropped.
  function tx<T>(fn: (t: postgres.TransactionSql) => Promise<T>): Promise<T> {
    return db.begin(async (t) => {
      await t.unsafe(`set local statement_timeout = '5s'`)
      return fn(t)
    }) as Promise<T>
  }

  async function select(t: Sql, where: string, params: postgres.ParameterOrJSON<never>[] = [], tail = 'order by l.created_at') {
    const rows = await t.unsafe(`select ${LEAD_COLUMNS} from public.leads l join public.lead_followup f on f.lead_id = l.id where ${where} ${tail}`, params)
    return rows.map((r) => toLead(r as Row))
  }

  async function consume(t: postgres.TransactionSql, nonce: string, leadId: number | null, action: Action) {
    const rows = await t`insert into public.lead_action_uses (nonce, lead_id, action) values (${nonce}, ${leadId}, ${action}) on conflict (nonce) do nothing returning nonce`
    return rows.length === 1
  }

  return {
    async rateHit(key, limit) {
      return tx(async (t) => {
        const [row] = await t`
          insert into public.lead_rate_limit (key, window_start, hits) values (${key}, date_trunc('hour', now()), 1)
          on conflict (key, window_start) do update set hits = public.lead_rate_limit.hits + 1
          returning hits`
        return Number(row.hits) > limit
      })
    },

    async saveLead(lead, meta) {
      return tx(async (t) => {
        const [row] = await t`
          insert into public.leads (submitted_at, name, company, email, phone, industry, company_size, problems, other_problem, timeline, budget,
            message, locale, source_url, utm_source, utm_medium, utm_campaign, utm_term, utm_content, landing_page, referrer, brief, ip_hash, user_agent)
          values (${lead.submittedAt}, ${lead.name}, ${lead.company}, ${lead.email}, ${lead.phone ?? null}, ${lead.industry}, ${lead.companySize},
            ${t.json(lead.problems)}, ${lead.otherProblem ?? null}, ${lead.timeline}, ${lead.budget}, ${lead.message ?? null}, ${lead.locale},
            ${lead.sourceUrl ?? null}, ${lead.utm_source ?? null}, ${lead.utm_medium ?? null}, ${lead.utm_campaign ?? null}, ${lead.utm_term ?? null},
            ${lead.utm_content ?? null}, ${lead.landing_page ?? null}, ${lead.referrer ?? null},
            ${lead.brief ? t.json(lead.brief) : null}, ${meta.ipHash}, ${meta.userAgent})
          on conflict (email, submitted_at) do nothing
          returning id`
        if (!row) return null
        await t`insert into public.lead_followup (lead_id) values (${row.id})`
        return Number(row.id)
      })
    },

    async getLead(id) {
      const [lead] = await tx((t) => select(t, 'l.id = $1', [id]))
      return lead ?? null
    },

    async mailsToday(kinds) {
      const [row] = await tx((t) => t`select count(*)::int as n from public.lead_events where day = (now() at time zone 'America/Vancouver')::date and ok and kind = any(${kinds as string[]})`)
      return Number(row.n)
    },

    async lastEventAt(kind) {
      const [row] = await tx((t) => t`select max(created_at) as at from public.lead_events where kind = ${kind} and ok`)
      return date(row.at)
    },

    async eventToday(kind) {
      const rows = await tx((t) => t`select 1 from public.lead_events where day = (now() at time zone 'America/Vancouver')::date and kind = ${kind} and ok limit 1`)
      return rows.length > 0
    },

    async logEvent(e) {
      await tx((t) => t`insert into public.lead_events (kind, ok, lead_id, ref, detail) values (${e.kind}, ${e.ok}, ${e.leadId ?? null}, ${e.ref ?? null}, ${e.detail?.slice(0, 500) ?? null})`)
    },

    async markAlert(leadId, outcome) {
      await tx(async (t) => {
        if ('held' in outcome) await t`update public.lead_followup set alert_held = true where lead_id = ${leadId}`
        else if (outcome.sent) await t`update public.lead_followup set alert_sent_at = now(), alert_attempts = alert_attempts + 1, alert_error = null where lead_id = ${leadId}`
        else await t`update public.lead_followup set alert_attempts = alert_attempts + 1, alert_error = ${outcome.error} where lead_id = ${leadId}`
      })
    },

    async tokenUsedAt(nonce) {
      const [row] = await tx((t) => t`select used_at from public.lead_action_uses where nonce = ${nonce}`)
      return row ? date(row.used_at) : null
    },

    async tapStatus(nonce, leadId, action, status) {
      return tx(async (t) => {
        const [row] = await t`select status from public.leads where id = ${leadId} for update`
        if (!row) return 'missing'
        const seen = await t`select 1 from public.lead_action_uses where nonce = ${nonce}`
        if (seen.length > 0) return 'used'
        if (!canMove(row.status as LeadStatus, status)) return 'stale'
        if (!(await consume(t, nonce, leadId, action))) return 'used'
        await t`update public.leads set status = ${status} where id = ${leadId}`
        await t`update public.lead_followup set status_changed_at = now() where lead_id = ${leadId}`
        return 'ok'
      })
    },

    async tapSnooze(nonce, leadId, until) {
      return tx(async (t) => {
        const exists = await t`select 1 from public.leads where id = ${leadId} for update`
        if (exists.length === 0) return 'missing'
        if (!(await consume(t, nonce, leadId, 'snooze'))) return 'used'
        await t`
          update public.lead_followup set snoozed_until = ${until}, snooze_count = snooze_count + 1, reminder_sent_at = null, due_today_sent_at = null
          where lead_id = ${leadId}`
        return 'ok'
      })
    },

    async tapNote(nonce, leadId, note) {
      const column = note === 'holding' ? 'holding_note_sent_at' : 'tried_note_sent_at'
      return tx(async (t): Promise<NoteTap> => {
        const [lead] = await select(t, 'l.id = $1', [leadId], 'for update of l, f')
        if (!lead) return { result: 'missing' }
        if (!(await consume(t, nonce, leadId, note === 'holding' ? 'note_holding' : 'note_tried'))) return { result: 'used' }
        if (lead.status === 'not_fit' || lead.follow[note === 'holding' ? 'holdingNoteSentAt' : 'triedNoteSentAt']) return { result: 'blocked' }
        await t.unsafe(`update public.lead_followup set ${column} = now() where lead_id = $1`, [leadId])
        return { result: 'ok', lead }
      })
    },

    async releaseNote(nonce, leadId, note) {
      const column = note === 'holding' ? 'holding_note_sent_at' : 'tried_note_sent_at'
      await tx(async (t) => {
        await t`delete from public.lead_action_uses where nonce = ${nonce}`
        await t.unsafe(`update public.lead_followup set ${column} = null where lead_id = $1`, [leadId])
      })
    },

    async tapAway(nonce, action, away) {
      return tx(async (t) => {
        if (!(await consume(t, nonce, null, action))) return 'used'
        await t`
          insert into public.lead_settings (key, value, updated_at) values ('away', ${t.json(away)}, now())
          on conflict (key) do update set value = excluded.value, updated_at = now()`
        return 'ok'
      })
    },

    async getAway() {
      const [row] = await tx((t) => t`select value from public.lead_settings where key = 'away'`)
      const v = row?.value as Away | undefined
      return { on: Boolean(v?.on), until: typeof v?.until === 'string' ? v.until : null }
    },

    // A five-minute lease row, because session advisory locks do not hold through the transaction pooler.
    async claimTick() {
      const rows = await tx((t) => t`
        insert into public.lead_settings (key, value, updated_at) values ('cron_lease', '{}'::jsonb, now())
        on conflict (key) do update set updated_at = now() where public.lead_settings.updated_at < now() - interval '5 minutes'
        returning key`)
      return rows.length === 1
    },

    async releaseTick() {
      await tx((t) => t`update public.lead_settings set updated_at = 'epoch' where key = 'cron_lease'`)
    },

    async backfillFollowups() {
      const rows = await tx((t) => t`
        insert into public.lead_followup (lead_id)
        select l.id from public.leads l where not exists (select 1 from public.lead_followup f where f.lead_id = l.id)
        on conflict (lead_id) do nothing returning lead_id`)
      return rows.length
    },

    async unalerted() {
      return tx((t) =>
        select(t, `f.alert_sent_at is null and not f.alert_held and f.alert_attempts < $1 and l.created_at > now() - interval '14 days' and l.created_at < now() - interval '2 minutes'`, [ALERT_MAX_ATTEMPTS]),
      )
    },

    async heldUngrouped() {
      return tx((t) => select(t, `f.alert_held and f.alert_sent_at is null and f.grouped_at is null`))
    },

    async markGrouped(ids) {
      await tx((t) => t`update public.lead_followup set grouped_at = now() where lead_id = any(${ids})`)
    },

    async openLeads() {
      return tx((t) => select(t, `l.status = 'new' and l.created_at > now() - interval '30 days'`))
    },

    async markStep(leadId, step) {
      await tx((t) =>
        step === 'reminder'
          ? t`update public.lead_followup set reminder_sent_at = now() where lead_id = ${leadId}`
          : t`update public.lead_followup set due_today_sent_at = now(), reminder_sent_at = coalesce(reminder_sent_at, now()) where lead_id = ${leadId}`,
      )
    },

    async failStuckRuns() {
      const rows = await tx((t) => t`
        update public.ingest_runs set status = 'failed', finished_at = now(),
          error = coalesce(error || ' ', '') || 'Marked failed: still running after 1 hour.'
        where status = 'running' and started_at < now() - interval '1 hour'
        returning source_id`)
      return rows.map((r) => String(r.source_id))
    },

    async digestData() {
      return tx(async (t) => {
        const open = await select(t, `l.status = 'new'`, [], 'order by l.created_at desc limit 50')
        const [total] = await t`select count(*)::int as n from public.leads where status = 'new'`
        const booked = await select(t, `l.status = 'booked' and f.status_changed_at > now() - interval '14 days'`)
        const unalerted = await select(t, `f.alert_sent_at is null and l.status = 'new'`)
        const events = await t`
          select kind, ok, count(*)::int as count from public.lead_events
          where created_at > now() - interval '24 hours' group by kind, ok order by kind`
        const waitlists: DigestData['waitlists'] = []
        for (const name of ['ownvane', 'tapbody']) {
          const [exists] = await t`select to_regclass(${name + '.waitlist'}) is not null as ok`
          if (!exists.ok) continue
          const [row] = await t.unsafe(`
            select count(*) filter (where created_at > now() - interval '24 hours')::int as signups,
                   count(*) filter (where confirmed_at > now() - interval '24 hours')::int as confirmed
            from ${name}.waitlist`)
          waitlists.push({ name, signups: Number(row.signups), confirmed: Number(row.confirmed) })
        }
        const failed = await t`
          select source_id, error, started_at from public.ingest_runs
          where status = 'failed' and (started_at > now() - interval '24 hours' or finished_at > now() - interval '24 hours')
          order by started_at desc limit 20`
        const repeat = await t`
          select source_id from (
            select source_id, status, row_number() over (partition by source_id order by started_at desc) as n from public.ingest_runs
          ) r where n <= 2 group by source_id having count(*) = 2 and bool_and(status = 'failed') order by source_id`
        const [mails] = await t`select count(*)::int as n from public.lead_events where day = (now() at time zone 'America/Vancouver')::date and ok`
        return {
          open,
          openTotal: Number(total.n),
          booked,
          unalerted,
          events: events.map((e) => ({ kind: String(e.kind), ok: Boolean(e.ok), count: Number(e.count) })),
          waitlists,
          ingestFailed: failed.map((r) => ({ source: String(r.source_id), error: r.error == null ? null : String(r.error), startedAt: new Date(r.started_at as string) })),
          ingestRepeat: repeat.map((r) => String(r.source_id)),
          mailsToday: Number(mails.n),
        }
      })
    },

    async cleanup() {
      await tx(async (t) => {
        await t`delete from public.lead_rate_limit where window_start < now() - interval '1 day'`
        await t`delete from public.lead_events where created_at < now() - interval '180 days'`
      })
    },
  }
}
