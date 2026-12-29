import { inboxesOn } from '@/src/lib/team/env'
import { notFound } from 'next/navigation'
import LeaveForm from '@/src/components/team/LeaveForm'
import { Back } from '@/src/components/team/ui'
import { read } from '@/src/lib/team/session'

export default async function Leave({ params }: PageProps<'/team/people/person/[id]/leave'>) {
  const { id } = await params
  const { data } = await read('people.edit', async (t, m) => {
    const [person] = await t<{ name: string; inbox: boolean; tasks: number; leads: number }[]>`
      select p.full_name as name, exists (select 1 from team.mailbox where holder_id = p.id) as inbox,
        (select count(*)::int from team.task where ${id} in (assignee_id::text, contact_id::text) and status not in ('done', 'cancelled')) as tasks, (select count(*)::int from team.lead_assignment where person_id = p.id) as leads
      from team.person p where p.id = ${id} and p.id <> ${m.id} and p.status in ('active', 'paused')`
    if (!person) notFound()
    const people = await t<{ id: string; name: string; owner: boolean }[]>`select id, name, role = 'owner' as owner from team.directory() where status = 'active' and role in ('owner', 'staff') and id <> ${id} order by (id = ${m.id}) desc, name`
    return { person, people }
  })
  return (
    <>
      <Back href={`/team/people/person/${id}`}>{data.person.name}</Back>
      <LeaveForm person={id} {...data.person} inbox={inboxesOn() && data.person.inbox} people={[...data.people]} />
    </>
  )
}
