import { adminAuth } from '@/src/lib/team/auth'
import { asPerson } from '@/src/lib/team/db'
import { codeOf } from '@/src/lib/team/errors'
import { FILE_BUCKET } from '@/src/lib/team/files'
import { loadMember } from '@/src/lib/team/session'

export const dynamic = 'force-dynamic'
const missing = () => new Response('Not found', { status: 404 })

export async function GET(_request: Request, ctx: RouteContext<'/team/api/files/[id]'>) {
  const { id } = await ctx.params
  try {
    const { member } = await loadMember()
    if (!member) return missing()
    const name = await asPerson(member.claims, async (t) => {
      await t`select team.open_file(${id}::uuid)`
      const [file] = await t`select name from team.file where id = ${id}`
      return file?.name as string | undefined
    })
    if (!name) return missing()
    const { data, error } = await adminAuth().storage.from(FILE_BUCKET).createSignedUrl(id, 60, { download: name })
    if (error) return new Response('Try again', { status: 503 })
    return new Response(null, { status: 302, headers: { Location: data.signedUrl } })
  } catch (error) {
    return codeOf(error) === 'unavailable' ? new Response('Try again', { status: 503 }) : missing()
  }
}
