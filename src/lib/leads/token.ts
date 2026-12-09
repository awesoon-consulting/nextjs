import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export const LEAD_ACTIONS = ['called', 'booked', 'not_fit', 'snooze', 'note_holding', 'note_tried'] as const
export const SETTING_ACTIONS = ['away_on', 'away_off'] as const
export type LeadAction = (typeof LEAD_ACTIONS)[number]
export type SettingAction = (typeof SETTING_ACTIONS)[number]
export type Action = LeadAction | SettingAction

export type TokenClaims = { leadId: number | null; action: Action; exp: number; nonce: string }
export type Verified = { ok: true; claims: TokenClaims } | { ok: false; reason: 'invalid' | 'expired' }

export const TOKEN_TTL_MS = 14 * 24 * 60 * 60 * 1000
// A note link writes to a prospect, so it lives shorter; the daily digest always carries fresh ones.
export const NOTE_TOKEN_TTL_MS = 3 * 24 * 60 * 60 * 1000
const ALL: readonly string[] = [...LEAD_ACTIONS, ...SETTING_ACTIONS]

function mac(secret: string, payload: string) {
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

export function signToken(secret: string, leadId: number | null, action: Action, now = new Date()): string {
  const ttl = action === 'note_holding' || action === 'note_tried' ? NOTE_TOKEN_TTL_MS : TOKEN_TTL_MS
  const claims = { l: leadId, a: action, e: Math.floor((now.getTime() + ttl) / 1000), n: randomBytes(16).toString('base64url') }
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url')
  return `${payload}.${mac(secret, payload)}`
}

export function verifyToken(secret: string, token: string, now = new Date()): Verified {
  if (typeof token !== 'string' || token.length > 400) return { ok: false, reason: 'invalid' }
  const [payload, signature, extra] = token.split('.')
  if (!payload || !signature || extra !== undefined) return { ok: false, reason: 'invalid' }
  const expected = Buffer.from(mac(secret, payload))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return { ok: false, reason: 'invalid' }

  let raw: { l?: unknown; a?: unknown; e?: unknown; n?: unknown }
  try {
    raw = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  } catch {
    return { ok: false, reason: 'invalid' }
  }
  const leadId = raw.l === null ? null : Number.isInteger(raw.l) ? (raw.l as number) : undefined
  if (leadId === undefined || typeof raw.a !== 'string' || !ALL.includes(raw.a) || typeof raw.e !== 'number' || typeof raw.n !== 'string') {
    return { ok: false, reason: 'invalid' }
  }
  const action = raw.a as Action
  if ((LEAD_ACTIONS as readonly string[]).includes(action) !== (leadId !== null)) return { ok: false, reason: 'invalid' }
  if (raw.e * 1000 < now.getTime()) return { ok: false, reason: 'expired' }
  return { ok: true, claims: { leadId, action, exp: raw.e, nonce: raw.n } }
}
