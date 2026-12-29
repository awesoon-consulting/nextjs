import { asPerson, type Tx } from './db'
import { can, type Operation } from './can'
import { codeOf } from './errors'
import { loadMember } from './session'

/** Quotes every cell, and disarms text a spreadsheet would run as a formula. */
export const csv = (rows: (string | number | null)[][]) =>
  `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell ?? '').replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`).join(',')).join('\r\n')}\r\n`

export async function download(operation: Operation, name: string, rows: (t: Tx) => Promise<(string | number | null)[][]>) {
  try {
    const { member } = await loadMember()
    if (!member || !can(member.role, operation)) return new Response('Not found', { status: 404 })
    const body = csv(await asPerson(member.claims, rows))
    return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"` } })
  } catch (error) {
    return codeOf(error) === 'unavailable' ? new Response('Try again', { status: 503 }) : new Response('Not found', { status: 404 })
  }
}
