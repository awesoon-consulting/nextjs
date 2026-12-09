import type { Away } from '../../src/lib/leads/away'
import type { LeadEnv } from '../../src/lib/leads/env'
import { canMove, type DigestData, type EventInput, type LeadStore, type StoredLead } from '../../src/lib/leads/store'
import type { LeadDeps } from '../../src/lib/leads/submit'
import { local } from '../../src/lib/leads/time'
import type { Lead } from '../../src/lib/leads/validate'

process.env.LEAD_IP_SALT = 'test-salt-for-ip-hashes'

export const SECRET = 's'.repeat(40)

export const env: LeadEnv = {
  resendKey: 'resend-test',
  alertTo: 'ray@alerts.test',
  alertFrom: 'Awesoon leads <leads@site.test>',
  noteFrom: 'Ray Rasouli <ray@site.test>',
  replyTo: 'ray@site.test',
  secret: SECRET,
  siteUrl: 'https://site.test',
  senderAddress: '1 Test St, Vancouver, BC, Canada',
}

export type Sent = { to: string[]; from: string; subject: string; text: string; html?: string; reply_to?: string; key: string }

export function fakeFetch(ok: boolean | (() => boolean) = true) {
  const sent: Sent[] = []
  const impl = (async (url: string, init: RequestInit) => {
    if (url !== 'https://api.resend.com/emails') throw new Error(`unexpected fetch ${url}`)
    const pass = typeof ok === 'function' ? ok() : ok
    if (pass) sent.push({ ...JSON.parse(String(init.body)), key: (init.headers as Record<string, string>)['Idempotency-Key'] })
    return new Response('{}', { status: pass ? 200 : 500 })
  }) as unknown as typeof fetch
  return { impl, sent }
}

type Event = EventInput & { at: Date }

export class FakeStore implements LeadStore {
  leads: StoredLead[] = []
  events: Event[] = []
  uses = new Map<string, { leadId: number | null; action: string; at: Date }>()
  away: Away = { on: false, until: null }
  hits = new Map<string, number>()
  failSave = false
  failRate = false
  stuck: string[] = []
  digest: Partial<DigestData> = {}
  constructor(public clock: () => Date) {}

  private today(d: Date) {
    return local(d).day
  }
  async rateHit(key: string, limit: number) {
    if (this.failRate) throw new Error('rate table down')
    const n = (this.hits.get(key) ?? 0) + 1
    this.hits.set(key, n)
    return n > limit
  }
  async saveLead(lead: Lead) {
    if (this.failSave) throw new Error('connect ETIMEDOUT')
    if (this.leads.some((l) => l.email === lead.email && l.submittedAt === lead.submittedAt)) return null
    return this.add(lead).id
  }
  add(lead: Lead, createdAt = this.clock()) {
    const stored: StoredLead = {
      ...lead,
      id: this.leads.length + 1,
      createdAt,
      status: 'new',
      follow: {
        alertSentAt: null,
        alertAttempts: 0,
        alertHeld: false,
        groupedAt: null,
        reminderSentAt: null,
        dueTodaySentAt: null,
        snoozedUntil: null,
        snoozeCount: 0,
        holdingNoteSentAt: null,
        triedNoteSentAt: null,
        statusChangedAt: null,
      },
    }
    this.leads.push(stored)
    return stored
  }
  async getLead(id: number) {
    const l = this.leads.find((x) => x.id === id)
    return l ? structuredClone(l) : null
  }
  async mailsToday(kinds: readonly string[]) {
    const day = this.today(this.clock())
    return this.events.filter((e) => e.ok && kinds.includes(e.kind) && this.today(e.at) === day).length
  }
  async lastEventAt(kind: string) {
    const list = this.events.filter((e) => e.ok && e.kind === kind)
    return list.length ? list[list.length - 1].at : null
  }
  async eventToday(kind: string) {
    return (await this.mailsToday([kind])) > 0
  }
  async logEvent(e: EventInput) {
    this.events.push({ ...e, at: this.clock() })
  }
  async markAlert(id: number, outcome: { sent: true } | { sent: false; error: string } | { held: true }) {
    const f = this.leads.find((l) => l.id === id)!.follow
    if ('held' in outcome) f.alertHeld = true
    else {
      f.alertAttempts++
      if (outcome.sent) f.alertSentAt = this.clock()
    }
  }
  async tokenUsedAt(nonce: string) {
    return this.uses.get(nonce)?.at ?? null
  }
  private consume(nonce: string, leadId: number | null, action: string) {
    if (this.uses.has(nonce)) return false
    this.uses.set(nonce, { leadId, action, at: this.clock() })
    return true
  }
  async tapStatus(nonce: string, leadId: number, action: string, status: StoredLead['status']) {
    const lead = this.leads.find((l) => l.id === leadId)
    if (!lead) return 'missing' as const
    if (this.uses.has(nonce)) return 'used' as const
    if (!canMove(lead.status, status)) return 'stale' as const
    this.consume(nonce, leadId, action)
    lead.status = status
    lead.follow.statusChangedAt = this.clock()
    return 'ok' as const
  }
  async tapSnooze(nonce: string, leadId: number, until: Date) {
    const lead = this.leads.find((l) => l.id === leadId)
    if (!lead) return 'missing' as const
    if (!this.consume(nonce, leadId, 'snooze')) return 'used' as const
    Object.assign(lead.follow, { snoozedUntil: until, snoozeCount: lead.follow.snoozeCount + 1, reminderSentAt: null, dueTodaySentAt: null })
    return 'ok' as const
  }
  async tapNote(nonce: string, leadId: number, note: 'holding' | 'tried') {
    const lead = this.leads.find((l) => l.id === leadId)
    if (!lead) return { result: 'missing' as const }
    if (!this.consume(nonce, leadId, `note_${note}`)) return { result: 'used' as const }
    const key = note === 'holding' ? 'holdingNoteSentAt' : 'triedNoteSentAt'
    if (lead.status === 'not_fit' || lead.follow[key]) return { result: 'blocked' as const }
    lead.follow[key] = this.clock()
    return { result: 'ok' as const, lead: structuredClone(lead) }
  }
  async releaseNote(nonce: string, leadId: number, note: 'holding' | 'tried') {
    this.uses.delete(nonce)
    this.leads.find((l) => l.id === leadId)!.follow[note === 'holding' ? 'holdingNoteSentAt' : 'triedNoteSentAt'] = null
  }
  async tapAway(nonce: string, action: string, away: Away) {
    if (!this.consume(nonce, null, action)) return 'used' as const
    this.away = away
    return 'ok' as const
  }
  async getAway() {
    return this.away
  }
  leased = false
  async claimTick() {
    if (this.leased) return false
    this.leased = true
    return true
  }
  async releaseTick() {
    this.leased = false
  }
  async backfillFollowups() {
    return 0
  }
  async unalerted() {
    const settled = this.clock().getTime() - 2 * 60_000
    return this.leads
      .filter((l) => !l.follow.alertSentAt && !l.follow.alertHeld && l.follow.alertAttempts < 50 && l.createdAt.getTime() < settled)
      .map((l) => structuredClone(l))
  }
  async heldUngrouped() {
    return this.leads.filter((l) => l.follow.alertHeld && !l.follow.alertSentAt && !l.follow.groupedAt).map((l) => structuredClone(l))
  }
  async markGrouped(ids: number[]) {
    for (const l of this.leads) if (ids.includes(l.id)) l.follow.groupedAt = this.clock()
  }
  async openLeads() {
    return this.leads.filter((l) => l.status === 'new').map((l) => structuredClone(l))
  }
  async markStep(id: number, step: 'reminder' | 'due_today') {
    const f = this.leads.find((l) => l.id === id)!.follow
    if (step === 'reminder') f.reminderSentAt = this.clock()
    else {
      f.dueTodaySentAt = this.clock()
      f.reminderSentAt ??= this.clock()
    }
  }
  async failStuckRuns() {
    const s = this.stuck
    this.stuck = []
    return s
  }
  async digestData(): Promise<DigestData> {
    return {
      open: this.leads.filter((l) => l.status === 'new').reverse().slice(0, 50),
      openTotal: this.leads.filter((l) => l.status === 'new').length,
      booked: this.leads.filter((l) => l.status === 'booked'),
      unalerted: this.leads.filter((l) => !l.follow.alertSentAt && l.status === 'new'),
      events: [],
      waitlists: [],
      ingestFailed: [],
      ingestRepeat: [],
      mailsToday: await this.mailsToday(['alert', 'reminder', 'due_today', 'digest', 'grouped']),
      ...this.digest,
    }
  }
  async cleanup() {}
}

export function makeDeps(start: Date, opts: { ok?: boolean | (() => boolean); envPatch?: Partial<LeadEnv> } = {}) {
  let now = start
  const clock = () => now
  const store = new FakeStore(clock)
  const { impl, sent } = fakeFetch(opts.ok ?? true)
  const deps: LeadDeps = { env: { ...env, ...opts.envPatch }, store, fetch: impl, now: clock }
  return { deps, store, sent, setNow: (d: Date) => (now = d) }
}

export const goodLead = {
  name: 'Jane Smith',
  company: 'Acme Manufacturing',
  email: 'Jane@Acme.test',
  phone: '+1 604 555 0100',
  industry: 'manufacturing',
  companySize: '51-200',
  problems: ['spreadsheets', 'manual'],
  otherProblem: 'Inventory counts never match.',
  timeline: 'asap',
  budget: '25k-75k',
  locale: 'en',
  sourceUrl: '/en/contact',
  utm_source: 'google',
}

export function postLead(body: unknown, ip = '1.2.3.4') {
  return new Request('https://site.test/api/submit-lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
}
