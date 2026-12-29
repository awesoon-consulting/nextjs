import Link from 'next/link'
import WeekForm, { type Line, type WorkItem } from '@/src/components/team/WeekForm'
import { Back, Card, Note, Row, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { addDays, longDay, mondayOf, today } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'

export default async function Time({ searchParams }: PageProps<'/team/time'>) {
  const asked = (await searchParams).week
  const { me, data } = await read('time.own', async (t, m) => {
    const now = today(m.timeZone)
    const week = mondayOf(typeof asked === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(asked) && !Number.isNaN(Date.parse(asked)) ? asked : now)
    const [sheet] = await t<{ id: string; status: string; version: number; question: string | null }[]>`select id, status, version, question from team.timesheet where person_id = ${m.id} and week_start = ${week}`
    const lines = sheet ? await t<Line[]>`select project_id as project, task_id as task, to_char(work_date, 'YYYY-MM-DD') as date, minutes from team.time_entry where timesheet_id = ${sheet.id}` : []
    const works =
      m.role === 'subcontractor'
        ? await t<WorkItem[]>`select k.project_id as project, k.id as task, k.title as name from team.task k where k.assignee_id = ${m.id} and (k.status not in ('done', 'cancelled') or k.updated_at > now() - interval '30 days' or k.id = any(${lines.map((l) => l.task)}::uuid[])) order by k.due_on nulls last, k.title`
        : await t<WorkItem[]>`select id as project, null::uuid as task, name from team.project where status in ('planned', 'active') or id = any(${lines.filter((l) => !l.task).map((l) => l.project)}::uuid[]) order by name`
    const [boss] = m.role === 'subcontractor' ? [] : await t<{ n: string }[]>`select split_part(name, ' ', 1) as n from team.directory() where role = 'owner' and status = 'active' and id <> ${m.id} order by name limit 1`
    return { now, week, sheet, lines, works, boss: boss?.n ?? null }
  })
  const t = teamCopy(me.language)
  const { week, sheet, works, lines } = data
  const thisWeek = mondayOf(data.now)
  const link = 'inline-flex min-h-11 items-center font-semibold text-[#7D9CCB] hover:text-[#B9CBE6]'
  return (
    <>
      {me.role !== 'subcontractor' && <Back href="/team/work">{t('nav.work')}</Back>}
      {works.length === 0 && lines.length === 0 ? (
        <>
          <Title>{t('time.yours')}</Title>
          <Card><Note>{t('time.noWork')}</Note></Card>
        </>
      ) : (
        <WeekForm
          key={`${week}:${sheet?.status}`}
          week={week}
          days={Array.from({ length: 7 }, (_, i) => addDays(week, i))}
          works={[...works]}
          lines={[...lines]}
          version={sheet?.version ?? 0}
          status={(sheet?.status ?? 'draft') as 'draft'}
          question={sheet?.question ?? null}
          to={data.boss ?? 'Awesoon'}
          now={data.now}
        />
      )}
      <Row>
        <Link href={`?week=${addDays(week, -7)}`} className={link}>‹ {t('time.weekOf', { day: longDay(me.language, addDays(week, -7)) })}</Link>
        {week < thisWeek && <Link href={`?week=${addDays(week, 7)}`} className={`${link} ml-auto`}>{t('time.weekOf', { day: longDay(me.language, addDays(week, 7)) })} ›</Link>}
      </Row>
    </>
  )
}
