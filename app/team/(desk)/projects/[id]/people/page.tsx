import { notFound } from 'next/navigation'
import MemberSwitch from '@/src/components/team/MemberSwitch'
import { Back, Card, Note, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function ProjectPeople({ params }: PageProps<'/team/projects/[id]/people'>) {
  const { id } = await params
  const { me, data } = await read('project.edit', async (t) => {
    const [project] = await t<{ name: string }[]>`select name from team.project where id = ${id}`
    if (!project) notFound()
    const people = await t<{ id: string; name: string; on: boolean }[]>`
      select d.id, d.name, exists (select 1 from team.project_member m where m.project_id = ${id} and m.person_id = d.id) as on from team.directory() d where d.role = 'staff' order by d.name`
    return { project, people }
  })
  const t = teamCopy(me.language)
  return (
    <>
      <Back href={`/team/projects/${id}`}>{data.project.name}</Back>
      <Top title={t('projects.whoOn')} note={t('projects.whoOnNote')} />
      {data.people.length === 0 && <Card><Note>{t('projects.noStaff')}</Note></Card>}
      {data.people.length > 0 && (
        <Card className="!py-4">
          {data.people.map((p) => <MemberSwitch key={p.id} project={id} person={p.id} label={p.name} on={p.on} />)}
        </Card>
      )}
    </>
  )
}
