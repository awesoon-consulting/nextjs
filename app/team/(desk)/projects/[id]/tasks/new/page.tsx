import { notFound } from 'next/navigation'
import { TaskForm } from '@/src/components/team/Forms'
import { Back, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function NewTask({ params }: PageProps<'/team/projects/[id]/tasks/new'>) {
  const { id } = await params
  const { me, data } = await read('task.edit', async (t) => {
    const [project] = await t`select 1 from team.project where id = ${id}`
    if (!project) notFound()
    return t<{ id: string; name: string; owner: boolean }[]>`select id, name, role = 'owner' as owner from team.directory() order by name`
  })
  const t = teamCopy(me.language)
  return (
    <>
      <Back href={`/team/projects/${id}/tasks`}>{t('task.many')}</Back>
      <Title>{t('task.add')}</Title>
      <TaskForm project={id} people={[...data]} />
    </>
  )
}
