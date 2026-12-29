import { notFound } from 'next/navigation'
import { Blocks } from '@/src/components/team/Art'
import { Back, Card, Door, Grid, Note, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { read } from '@/src/lib/team/session'

export default async function MakeTask({ params }: PageProps<'/team/inbox/[thread]/task'>) {
  if (!inboxesOn()) notFound()
  const { thread } = await params
  const { me, data } = await read('task.edit', async (t) => {
    const [mail] = await t<{ subject: string }[]>`select subject from team_mail.thread where id = ${thread}`
    if (!mail) notFound()
    return { subject: mail.subject, projects: await t<{ id: string; name: string; done: number; total: number }[]>`
      select p.id, p.name, count(k.id) filter (where k.status = 'done')::int as done, count(k.id) filter (where k.status <> 'cancelled')::int as total
      from team.project p left join team.task k on k.project_id = p.id where p.status = 'active' group by p.id order by p.name` }
  })
  const t = teamCopy(me.language)
  const title = encodeURIComponent(data.subject.replace(/^((re|fwd?|tr|rv)\s*:\s*)+/i, '').slice(0, 200))
  return (
    <>
      <Back href={`/team/inbox/${thread}`}>{t('inbox.theEmail')}</Back>
      <Title>{t('inbox.whichProject')}</Title>
      {data.projects.length === 0 && <Card><Note>{t('projects.none')}</Note></Card>}
      <Grid>{data.projects.map((p) => <Door key={p.id} href={`/team/projects/${p.id}/tasks/new?title=${title}`} art={<Blocks done={p.done} total={p.total} height={180} />} title={p.name} note={t('projects.done', { done: p.done, total: p.total })} />)}</Grid>
    </>
  )
}
