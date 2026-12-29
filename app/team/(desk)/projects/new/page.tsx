import { ProjectForm } from '@/src/components/team/Forms'
import { Back, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function NewProject() {
  const { me, data } = await read('project.edit', (t) => t<{ id: string; name: string }[]>`select id, name from team.directory() where role = 'staff' order by name`)
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/projects">{t('projects.title')}</Back>
      <Title>{t('projects.new')}</Title>
      <ProjectForm people={[...data]} />
    </>
  )
}
