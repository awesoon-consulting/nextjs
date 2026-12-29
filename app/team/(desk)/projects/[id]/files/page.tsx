import { notFound } from 'next/navigation'
import FileList, { filesOf } from '@/src/components/team/FileList'
import { AddFile } from '@/src/components/team/Forms'
import { Back, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function ProjectFiles({ params }: PageProps<'/team/projects/[id]/files'>) {
  const { id } = await params
  const { me, data } = await read('project.read', async (t) => {
    const [project] = await t<{ name: string }[]>`select name from team.project where id = ${id}`
    if (!project) notFound()
    return { project, files: await filesOf(t, { project: id }) }
  })
  const t = teamCopy(me.language)
  return (
    <>
      <Back href={`/team/projects/${id}`}>{data.project.name}</Back>
      <Top title={t('files.title')} note={t('files.projectNote')} action={<AddFile project={id} task={null} />} />
      <FileList files={data.files} language={me.language} timeZone={me.timeZone} />
    </>
  )
}
