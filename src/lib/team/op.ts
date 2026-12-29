import 'server-only'
import { headers } from 'next/headers'
import { after } from 'next/server'
import type { z } from 'zod'
import { can, type Operation } from './can'
import { asPerson, type Tx } from './db'
import { TeamError, codeOf, type Result } from './errors'
import { hostName } from './headers'
import { sendNotices } from './notices'
import { loadMember, type Member } from './session'

/** Next only compares Origin when the browser sends one. Here a change without a matching Origin is refused.
 * A save sent while leaving a page is passed on inside our server under another Host; the first one is in x-forwarded-host, which no other site can set. */
export async function sameOrigin() {
  const list = await headers()
  try {
    return hostName(new URL(list.get('origin') ?? '').host) === hostName(list.get('x-forwarded-host') ?? list.get('host'))
  } catch {
    return false
  }
}

export function failed(error: unknown, operation: string): { ok: false; code: ReturnType<typeof codeOf>; field?: string } {
  const code = codeOf(error)
  if (code === 'unavailable') console.error('team operation failed', operation, (error as { code?: string })?.code ?? (error as Error)?.name)
  return { ok: false, code, field: error instanceof TeamError ? error.field : undefined }
}

type Options = { notify?: boolean }

/** The only way to define a change. Order matters: origin, person, role, input, then the work as that person. */
export function op<S extends z.ZodType, T>(
  operation: Operation,
  schema: S,
  run: (t: Tx, input: z.output<S>, me: Member) => Promise<T>,
  { notify = false }: Options = {},
) {
  return async (input: z.input<S>): Promise<Result<T>> => {
    try {
      if (!(await sameOrigin())) return { ok: false, code: 'signed_out' }
      const { member } = await loadMember()
      if (!member) return { ok: false, code: 'signed_out' }
      if (!can(member.role, operation)) return { ok: false, code: 'not_found' }
      const parsed = schema.safeParse(input)
      if (!parsed.success) return { ok: false, code: 'invalid', field: parsed.error.issues[0]?.path.join('.') }
      const data = await asPerson(member.claims, (t) => run(t, parsed.data, member))
      if (notify) after(() => sendNotices())
      return { ok: true, data }
    } catch (error) {
      return failed(error, operation)
    }
  }
}
