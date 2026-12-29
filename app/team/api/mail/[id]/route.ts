import { adminAuth } from '@/src/lib/team/auth'
import { asPerson } from '@/src/lib/team/db'
import { inboxesOn } from '@/src/lib/team/env'
import { codeOf } from '@/src/lib/team/errors'
import { MAIL_BUCKET } from '@/src/lib/team/mail-worker'
import { loadMember } from '@/src/lib/team/session'

export const dynamic = 'force-dynamic'
const missing = () => new Response('Not found', { status: 404 })

export async function GET(_request: Request, ctx: RouteContext<'/team/api/mail/[id]'>) {
  const { id } = await ctx.params
  try {
    const { member } = await loadMember()
    if (!member || !inboxesOn()) return missing()
    const [file] = await asPerson(member.claims, (t) => t<{ name: string }[]>`select name from team_mail.attachment where id = ${id} and status = 'ready'`)
    if (!file) return missing()
    const { data, error } = await adminAuth().storage.from(MAIL_BUCKET).createSignedUrl(`file/${id}`, 60, { download: file.name })
    if (error) return new Response('Try again', { status: 503 })
    return new Response(null, { status: 302, headers: { Location: data.signedUrl } })
  } catch (error) {
    return codeOf(error) === 'unavailable' ? new Response('Try again', { status: 503 }) : missing()
  }
}
