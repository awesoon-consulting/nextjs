import { Do } from '@/src/components/team/Actions'
import { Bars, Blocks, Pillars, Single, Slabs } from '@/src/components/team/Art'
import { ButtonLink, Card, Door, Grid, Heading, Hero, Note, Row, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { addDays, dueLabel, hoursOf, mondayOf, today } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'
import { setTaskStatus } from '@/src/lib/team/work-actions'

type Task = { id: string; title: string; status: string; due: string | null; label: string | null; contact: string | null; steps: number; done: number; unread: number }

export default async function Home() {
  const { me, data } = await read('home.read', async (t, m) => {
    const now = today(m.timeZone)
    const week = mondayOf(now)
    const tasks = await t<Task[]>`
      select k.id, k.title, k.status, to_char(k.due_on, 'YYYY-MM-DD') as due, k.project_label as label, k.contact_first_name as contact,
        (select count(*)::int from team.task_step s where s.task_id = k.id) as steps,
        (select count(*)::int from team.task_step s where s.task_id = k.id and s.done_at is not null) as done,
        (select count(*)::int from team.task_thread(k.id) m where not m.mine and m.created_at > coalesce((select seen_at from team.task_seen e where e.task_id = k.id and e.person_id = ${m.id}), '-infinity')) as unread
      from team.my_tasks() k where k.status <> 'done' order by (k.status = 'review'), k.due_on nulls last, k.title limit 30`
    const days = await t<{ d: string; minutes: number }[]>`
      select to_char(e.work_date, 'YYYY-MM-DD') as d, sum(e.minutes)::int as minutes from team.time_entry e join team.timesheet s on s.id = e.timesheet_id
      where s.person_id = ${m.id} and s.week_start = ${week} group by 1`
    const [sheet] = await t<{ status: string }[]>`select status from team.timesheet where person_id = ${m.id} and week_start = ${week}`
    const leads = m.role === 'subcontractor' ? [] : await t<{ id: number; company: string; message: string | null }[]>`select id, company, message from team.visible_leads() where status = 'new' order by created_at`
    const waiting = m.role === 'owner' ? await t<{ name: string; minutes: number }[]>`
      select p.full_name as name, coalesce(sum(e.minutes), 0)::int as minutes from team.timesheet s join team.person p on p.id = s.person_id
      left join team.time_entry e on e.timesheet_id = s.id where s.status = 'submitted' group by p.id, p.full_name` : []
    const invites = m.role === 'owner' ? await t<{ id: string; name: string }[]>`
      select p.id, p.full_name as name from team.invite i join team.person p on p.id = i.person_id where i.accepted_at is null and i.cancelled_at is null order by i.created_at` : []
    const review = m.role === 'subcontractor' ? [] : await t<{ id: string; title: string }[]>`select id, title from team.task where status = 'review' and contact_id = ${m.id} order by updated_at`
    return { now, week, tasks, days, sheet, leads, waiting, invites, review }
  })
  const t = teamCopy(me.language)
  const first = me.first
  const daily = [0, 1, 2, 3, 4].map((i) => (data.days.find((d) => d.d === addDays(data.week, i))?.minutes ?? 0) / 60)
  const total = data.days.reduce((sum, d) => sum + d.minutes, 0)
  const [task, ...rest] = data.tasks
  const due = (x: Task) => dueLabel(t, me.language, x.due, data.now)
  const picture = (x: Task, height: number) => (x.steps ? <Blocks done={x.done} total={x.steps} height={height} label={t('task.steps', { done: x.done, total: x.steps })} /> : <Single tone="lit" height={height} />)
  const owner = me.role === 'owner'
  const count = owner ? [data.leads.length, data.waiting.length, data.invites.length, data.review.length].filter(Boolean).length : data.tasks.length

  const hours = (
    <Door
      key="hours"
      href="/team/time"
      art={<Bars values={daily} height={180} />}
      title={total ? t('home.hours', { hours: hoursOf(me.language, total) }) : t('home.addHours')}
      note={data.sheet?.status === 'submitted' ? t('home.hoursSent') : data.sheet?.status === 'approved' ? t('home.hoursApproved') : data.sheet?.status === 'questioned' ? t('home.hoursAsked') : total ? t('home.hoursOpen') : t('home.hoursNone')}
      tone={data.sheet?.status === 'questioned' ? 'warn' : undefined}
    />
  )
  const reviewDoors = data.review.map((x) => <Door key={x.id} href={`/team/tasks/${x.id}`} art={<Slabs count={3} lit={3} height={180} />} title={x.title} note={t('home.review')} tone="warn" />)

  if (owner) {
    const lead = data.leads[0]
    const minutes = data.waiting.reduce((sum, w) => sum + w.minutes, 0)
    const doors = [
      ...(data.waiting.length ? [<Door key="approve" href="/team/time/approve" art={<Bars values={data.waiting.map((w) => w.minutes / 300)} height={180} />} title={t('home.approve', { hours: hoursOf(me.language, minutes) })} note={t('home.from', { names: new Intl.ListFormat(me.language).format(data.waiting.map((w) => w.name.split(' ')[0])) })} />] : []),
      ...reviewDoors,
      ...data.invites.slice(0, 2).map((x) => <Door key={x.id} href={`/team/people/person/${x.id}`} art={<Pillars count={1} tone="dim" height={180} />} title={t('home.notJoined', { name: x.name.split(' ')[0] })} note={t('home.notJoinedNote')} />),
      ...data.tasks.slice(0, 2).map((x) => <Door key={x.id} href={`/team/tasks/${x.id}`} art={picture(x, 180)} title={x.title} note={due(x)?.text ?? x.label} tone={due(x)?.urgent ? 'warn' : undefined} />),
    ]
    return (
      <>
        <Title>{count ? t('home.ownerCount', { count, first }) : t('home.ownerNone', { first })}</Title>
        {lead && (
          <Hero art={<Single height={300} />}>
            <Heading>{t('home.lead', { company: lead.company })}</Heading>
            <Note>{t('home.leadNote')}</Note>
            <Row><ButtonLink href={`/team/leads/${lead.id}`}>{t('home.leadButton')}</ButtonLink></Row>
          </Hero>
        )}
        {doors.length > 0 && <Grid min={340}>{doors}</Grid>}
        {!lead && !doors.length && (
          <Hero art={<Pillars count={3} height={300} />}>
            <Heading>{t('home.start')}</Heading>
            <Note>{t('home.startNote')}</Note>
            <Row>
              <ButtonLink href="/team/people/invite">{t('people.invite')}</ButtonLink>
              <ButtonLink href="/team/projects/new" look="quiet">{t('projects.new')}</ButtonLink>
            </Row>
          </Hero>
        )}
      </>
    )
  }

  const sub = me.role === 'subcontractor'
  return (
    <>
      <Title>{task ? (sub ? t('home.subCount', { count, first }) : t('home.hello', { first })) : t('home.hello', { first })}</Title>
      {task ? (
        <Hero art={picture(task, 300)}>
          <Heading>{task.title}</Heading>
          <Note tone={due(task)?.urgent ? 'warn' : undefined}>{[due(task)?.text, task.steps ? t('task.steps', { done: task.done, total: task.steps }) : task.label].filter(Boolean).join('. ')}</Note>
          {task.status === 'review' && <Note>{t('task.inReview')}</Note>}
          <Row>
            <ButtonLink href={`/team/tasks/${task.id}`}>{t('home.openTask')}</ButtonLink>
            {!sub && <Do action={setTaskStatus} input={{ task: task.id, status: 'done' }} look="quiet">{t('task.done')}</Do>}
          </Row>
        </Hero>
      ) : (
        <Card><Note>{t('home.noTasks')}</Note></Card>
      )}
      <Grid min={340}>
        {reviewDoors}
        {rest.slice(0, 3).map((x) => <Door key={x.id} href={`/team/tasks/${x.id}`} art={picture(x, 180)} title={x.title} note={x.unread ? t('home.unread', { count: x.unread }) : (due(x)?.text ?? x.label)} tone={due(x)?.urgent ? 'warn' : undefined} />)}
        {data.leads.slice(0, 1).map((x) => <Door key={x.id} href={`/team/leads/${x.id}`} art={<Single height={180} />} title={x.company} note={t('home.leadYours')} tone="warn" />)}
        {hours}
      </Grid>
    </>
  )
}
