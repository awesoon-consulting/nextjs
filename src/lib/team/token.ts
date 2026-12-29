import { createHash, createHmac } from 'node:crypto'
import { need } from './env'

const sign = (purpose: string, value: string) => createHmac('sha256', need('TEAM_TOKEN_SECRET')).update(`${purpose}:${value}`).digest()

/** Rebuilt from the person and the send count, so the link itself is never stored and a resend stops the old one. */
export const inviteToken = (personId: string, sentCount: number) => sign('invite', `${personId}:${sentCount}`).toString('base64url')
export const hashToken = (token: string) => createHash('sha256').update(token).digest()
/** Limits are counted per email and address without writing either down. */
export const limitKey = (kind: string, value: string) => `${kind}:${sign('limit', `${kind}:${value.trim().toLowerCase()}`).toString('hex').slice(0, 32)}`
