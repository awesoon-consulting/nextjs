import { notFound } from 'next/navigation'
import FileList, { filesOf } from '@/src/components/team/FileList'
import { AddFile } from '@/src/components/team/Forms'
import { Back, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function TaskFiles({ params }: PageProps<'/team/tasks/[id]/files'>) {
  const { id } = await params
  const { me, data } = await read('file.read', async (t) => {
    const [task] = await t<{ title: string; project: string }[]>`select title, project_id as project from team.task where id = ${id}`
    if (!task) notFound()
    const files = await filesOf(t, { task: id })
    return { task, files }
  })
  const t = teamCopy(me.language)
  return (
    <>
      <Back href={`/team/tasks/${id}`}>{data.task.title}</Back>
      <Top title={t('files.count', { count: data.files.length })} note={t('files.taskNote')} action={<AddFile project={data.task.project} task={id} />} />
      <FileList files={data.files} language={me.language} timeZone={me.timeZone} />
    </>
  )
}
