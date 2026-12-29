import { notFound } from 'next/navigation'
import { MessageForm } from '@/src/components/team/Forms'
import Seen from '@/src/components/team/Seen'
import { Back, Card, Face, Note, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { moment } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'

export default async function Talk({ params }: PageProps<'/team/tasks/[id]/talk'>) {
  const { id } = await params
  const { me, data } = await read('task.read', async (t, m) => {
    const [task] = await t<{ title: string; other: string | null }[]>`select title, case when assignee_id = ${m.id} then contact_id else assignee_id end as other from team.task where id = ${id}`
    if (!task) notFound()
    const thread = await t<{ id: string; who: string; mine: boolean; body: string; created_at: Date }[]>`select id, who, mine, body, created_at from team.task_thread(${id}::uuid)`
    const other = m.role === 'subcontractor'
      ? (await t<{ n: string | null }[]>`select contact_first_name as n from team.my_tasks() where id = ${id}`)[0]?.n
      : (await t<{ n: string }[]>`select split_part(full_name, ' ', 1) as n from team.person where id = ${task.other}`)[0]?.n
    return { task, thread, other: other ?? null }
  })
  const t = teamCopy(me.language)
  const { task, thread, other } = data
  return (
    <>
      <Back href={`/team/tasks/${id}`}>{task.title}</Back>
      <Title>{other ? t('task.youAnd', { name: other }) : t('task.notes')}</Title>
      <Card>
        {thread.length === 0 && <Note>{t('task.noMessages')}</Note>}
        <ol className="flex flex-col gap-10">
          {thread.map((x) => (
            <li key={x.id} className="flex gap-5">
              <Face name={x.mine ? me.name : x.who} owner={x.mine && me.role === 'owner'} size={64} />
              <div className="flex min-w-0 flex-col gap-1.5">
                <strong className="text-[17px] font-semibold">{x.mine ? t('task.you') : x.who}, <time dateTime={x.created_at.toISOString()} className="font-normal text-[#A3A3A3]">{moment(me.language, x.created_at, me.timeZone)}</time></strong>
                <p className="whitespace-pre-line break-words text-[21px] leading-normal">{x.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
      <MessageForm task={id} to={other ?? 'Awesoon'} />
      <Seen task={id} last={thread.at(-1)?.id} />
    </>
  )
}
