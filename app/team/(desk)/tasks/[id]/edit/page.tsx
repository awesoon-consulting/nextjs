import { notFound } from 'next/navigation'
import { Do } from '@/src/components/team/Actions'
import { TaskForm } from '@/src/components/team/Forms'
import { Back, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'
import { setTaskStatus } from '@/src/lib/team/work-actions'

export default async function EditTask({ params }: PageProps<'/team/tasks/[id]/edit'>) {
  const { id } = await params
  const { me, data } = await read('task.edit', async (t) => {
    const [task] = await t<{ id: string; project: string; version: number; title: string; body: string | null; assignee: string | null; due: string | null }[]>`
      select id, project_id as project, version, title, body, assignee_id as assignee, to_char(due_on, 'YYYY-MM-DD') as due from team.task where id = ${id}`
    if (!task) notFound()
    const people = await t<{ id: string; name: string; owner: boolean }[]>`select id, name, role = 'owner' as owner from team.directory() order by name`
    return { task, people }
  })
  const t = teamCopy(me.language)
  return (
    <>
      <Back href={`/team/tasks/${id}`}>{data.task.title}</Back>
      <Title>{t('task.change')}</Title>
      <TaskForm key={data.task.version} project={data.task.project} people={[...data.people]} task={{ ...data.task }} />
      <Do action={setTaskStatus} input={{ task: id, status: 'cancelled' as const }} look="danger" sure={t('task.dropSure')} next={`/team/projects/${data.task.project}/tasks`}>{t('task.drop')}</Do>
    </>
  )
}
