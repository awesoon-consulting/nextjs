import { createHmac, timingSafeEqual } from 'node:crypto'
import { need } from './env'

export const FILE_BUCKET = 'team-files'
export const MAX_FILE_BYTES = 26214400

/** Proves that the person finishing an upload is the one who started it. */
export const uploadTicket = (file: string, person: string) => createHmac('sha256', need('TEAM_TOKEN_SECRET')).update(`upload:${file}:${person}`).digest('base64url')

export function checkTicket(ticket: string, file: string, person: string) {
  const given = Buffer.from(ticket)
  const expected = Buffer.from(uploadTicket(file, person))
  return given.length === expected.length && timingSafeEqual(given, expected)
}
