import Link from 'next/link'
import { notFound } from 'next/navigation'
import MemberSwitch from '@/src/components/team/MemberSwitch'
import { Back, Card, Heading, Note, Title } from '@/src/components/team/ui'
import type { Role } from '@/src/lib/team/can'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function PersonWork({ params }: PageProps<'/team/people/person/[id]/work'>) {
  const { id } = await params
  const { me, data } = await read('people.edit', async (t) => {
    const [person] = await t<{ name: string; role: Role }[]>`select full_name as name, role from team.person where id = ${id} and status <> 'removed'`
    if (!person) notFound()
    const projects = await t<{ id: string; name: string; on: boolean }[]>`
      select p.id, p.name, exists (select 1 from team.project_member m where m.project_id = p.id and m.person_id = ${id}) as on from team.project p where p.status in ('planned', 'active', 'paused') order by p.name`
    const tasks = await t<{ id: string; title: string; project: string }[]>`
      select k.id, k.title, p.name as project from team.task k join team.project p on p.id = k.project_id where k.assignee_id = ${id} and k.status not in ('done', 'cancelled') order by k.due_on nulls last`
    return { person, projects, tasks }
  })
  const t = teamCopy(me.language)
  const { person, projects, tasks } = data
  return (
    <>
      <Back href={`/team/people/person/${id}`}>{person.name}</Back>
      <Title>{t('people.workOf', { name: person.name.split(' ')[0] })}</Title>
      {person.role === 'staff' && (
        <Card>
          <Heading>{t('projects.title')}</Heading>
          {projects.length === 0 ? <Note>{t('projects.none')}</Note> : projects.map((p) => <MemberSwitch key={p.id} project={p.id} person={id} label={p.name} on={p.on} face={false} />)}
        </Card>
      )}
      <Card>
        <Heading>{t('task.many')}</Heading>
        {tasks.length === 0 && <Note>{person.role === 'subcontractor' ? t('people.giveTask') : t('people.noTasks')}</Note>}
        <ul>
          {tasks.map((k) => (
            <li key={k.id} className="border-b border-white/[0.08] last:border-0">
              <Link href={`/team/tasks/${k.id}`} className="flex flex-col gap-1 py-5 hover:text-[#B9CBE6]"><span className="text-xl font-semibold">{k.title}</span><span className="text-[#A3A3A3]">{k.project}</span></Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  )
}
