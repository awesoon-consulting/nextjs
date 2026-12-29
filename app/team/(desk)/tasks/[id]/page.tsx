import { notFound } from 'next/navigation'
import { Do } from '@/src/components/team/Actions'
import { Slabs } from '@/src/components/team/Art'
import StepList from '@/src/components/team/StepList'
import { Back, ButtonLink, Card, Door, Grid, Note, Row, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { dueLabel, today } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'
import { setTaskStatus } from '@/src/lib/team/work-actions'

export default async function Task({ params }: PageProps<'/team/tasks/[id]'>) {
  const { id } = await params
  const { me, data } = await read('task.read', async (t, m) => {
    const [task] = await t<{ id: string; project: string; title: string; body: string | null; status: string; due: string | null; assignee: string | null; contact: string | null }[]>`
      select k.id, k.project_id as project, k.title, k.body, k.status, to_char(k.due_on, 'YYYY-MM-DD') as due, k.assignee_id as assignee, k.contact_id as contact from team.task k where k.id = ${id}`
    if (!task) notFound()
    const steps = await t<{ id: string; title: string; note: string | null; done: boolean }[]>`select id, title, note, done_at is not null as done from team.task_step where task_id = ${id} order by position, title`
    const [{ files }] = await t<{ files: number }[]>`select count(*)::int as files from team.file where task_id = ${id}`
    const [talk] = await t<{ total: number; unread: number }[]>`
      select count(*)::int as total, count(*) filter (where not x.mine and x.created_at > coalesce((select seen_at from team.task_seen where task_id = ${id} and person_id = ${m.id}), '-infinity'))::int as unread from team.task_thread(${id}::uuid) x`
    let other: string | null
    if (m.role === 'subcontractor') other = (await t<{ n: string | null }[]>`select contact_first_name as n from team.my_tasks() where id = ${id}`)[0]?.n ?? null
    else other = (await t<{ n: string }[]>`select split_part(full_name, ' ', 1) as n from team.person where id = ${task.assignee === m.id ? task.contact : task.assignee}`)[0]?.n ?? null
    return { task, steps, files, talk, other }
  })
  const t = teamCopy(me.language)
  const { task, steps, files, talk, other } = data
  const mine = task.assignee === me.id
  const sub = me.role === 'subcontractor'
  const over = task.status === 'done' || task.status === 'cancelled'
  const due = over ? null : dueLabel(t, me.language, task.due, today(me.timeZone))
  const left = steps.filter((s) => !s.done).length
  return (
    <>
      <Back href={sub ? '/team' : `/team/projects/${task.project}/tasks`}>{sub ? t('nav.tasks') : t('task.many')}</Back>
      <Top title={task.title} note={over ? t(`task.state.${task.status as 'done'}`) : (due?.text ?? t('task.noDue'))} action={!sub && <ButtonLink href={`/team/tasks/${id}/edit`} look="quiet">{t('task.change')}</ButtonLink>} />
      {task.body && <Card><p className="max-w-[65ch] whitespace-pre-line text-xl leading-relaxed text-[#D4D4D4]">{task.body}</p></Card>}
      {steps.length > 0 && <StepList steps={[...steps]} locked={over} label={t('task.stepsName')} />}
      <Grid min={300}>
        <Door href={`/team/tasks/${id}/files`} art={<Slabs count={Math.max(files, 2)} lit={files} height={150} />} title={t('files.count', { count: files })} note={t('task.filesNote')} />
        <Door href={`/team/tasks/${id}/talk`} art={<Slabs count={3} lit={talk.unread ? 1 : 0} height={150} />} title={other ? t('task.talkTo', { name: other }) : t('task.notes')} note={talk.unread ? t('home.unread', { count: talk.unread }) : talk.total ? t('task.messages', { count: talk.total }) : t('task.noMessages')} tone={talk.unread ? 'warn' : undefined} />
      </Grid>
      {!over && (
        <Row>
          {mine && other && task.status !== 'review' && <Do action={setTaskStatus} input={{ task: id, status: 'review' }} sure={left ? t('task.stepsLeft', { count: left }) : undefined}>{t('task.sendReview')}</Do>}
          {!sub && <Do action={setTaskStatus} input={{ task: id, status: 'done' }} look={mine && other && task.status !== 'review' ? 'quiet' : 'primary'}>{task.status === 'review' && !mine ? t('task.approve') : t('task.done')}</Do>}
          {!sub && task.status === 'review' && <Do action={setTaskStatus} input={{ task: id, status: 'doing' }} look="quiet">{t('task.sendBack')}</Do>}
          {task.status === 'todo' && <Do action={setTaskStatus} input={{ task: id, status: 'doing' }} look="quiet">{t('task.start')}</Do>}
          {!sub && task.status === 'doing' && <Do action={setTaskStatus} input={{ task: id, status: 'client' }} look="quiet">{t('task.withClient')}</Do>}
        </Row>
      )}
      {task.status === 'review' && mine && <Note>{t('task.inReview')}</Note>}
      {!sub && over && <Row><Do action={setTaskStatus} input={{ task: id, status: 'doing' }} look="quiet">{t('task.reopen')}</Do></Row>}
    </>
  )
}
