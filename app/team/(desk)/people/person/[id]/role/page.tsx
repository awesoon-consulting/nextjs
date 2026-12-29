import { notFound } from 'next/navigation'
import RolePicker from '@/src/components/team/RolePicker'
import { Back, Note, Title } from '@/src/components/team/ui'
import type { Role } from '@/src/lib/team/can'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function PersonRole({ params }: PageProps<'/team/people/person/[id]/role'>) {
  const { id } = await params
  const { me, data } = await read('people.edit', async (t) => {
    const [person] = await t<{ name: string; role: Role }[]>`select full_name as name, role from team.person where id = ${id} and status in ('active', 'paused')`
    if (!person) notFound()
    return person
  })
  const t = teamCopy(me.language)
  return (
    <>
      <Back href={`/team/people/person/${id}`}>{data.name}</Back>
      <Title>{t('invite.see', { first: data.name.split(' ')[0] })}</Title>
      <Note>{t('people.roleNote')}</Note>
      <RolePicker person={id} role={data.role} />
    </>
  )
}
