import Decide from '@/src/components/team/Decide'
import { Bars } from '@/src/components/team/Art'
import { Back, Card, Grid, Heading, Note, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { addDays, hoursOf, longDay } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'

type Sheet = { id: string; version: number; gone: boolean; name: string; week: string; lines: { date: string; minutes: number; work: string }[] | null }

export default async function Approve() {
  const { me, data } = await read('time.decide', async (t) => ({
    sheets: await t<Sheet[]>`
      select s.id, s.version, p.status = 'removed' as gone, p.full_name as name, to_char(s.week_start, 'YYYY-MM-DD') as week,
        (select jsonb_agg(jsonb_build_object('date', to_char(e.work_date, 'YYYY-MM-DD'), 'minutes', e.minutes, 'work', coalesce(k.title, r.name)) order by e.work_date)
          from team.time_entry e join team.project r on r.id = e.project_id left join team.task k on k.id = e.task_id where e.timesheet_id = s.id) as lines
      from team.timesheet s join team.person p on p.id = s.person_id where s.status = 'submitted' order by s.week_start, p.full_name`,
    done: (await t<{ people: number; minutes: number }[]>`
      select count(distinct s.person_id)::int as people, coalesce(sum(e.minutes), 0)::int as minutes from team.timesheet s join team.time_entry e on e.timesheet_id = s.id
      where s.status = 'approved' and s.decided_at > now() - interval '14 days'`)[0],
  }))
  const t = teamCopy(me.language)
  const { sheets, done } = data
  return (
    <>
      <Back href="/team/work">{t('nav.work')}</Back>
      <Top title={t('time.toApprove')} note={sheets.length ? undefined : t('time.nothing')} />
      <Grid min={380}>
        {sheets.map((s) => {
          const lines = s.lines ?? []
          const days = [0, 1, 2, 3, 4, 5, 6].map((i) => lines.filter((l) => l.date === addDays(s.week, i)).reduce((sum, l) => sum + l.minutes, 0) / 60)
          const shown = days[5] || days[6] ? days : days.slice(0, 5)
          return (
            <Card key={s.id} className="flex flex-col gap-5">
              <Bars values={shown} height={240} label={shown.map((h) => String(Math.round(h * 100) / 100)).join(', ')} />
              <span className="font-heading text-[64px] font-semibold leading-none">{hoursOf(me.language, lines.reduce((sum, l) => sum + l.minutes, 0))}</span>
              <div className="flex flex-col gap-1.5">
                <Heading>{s.name}</Heading>
                <Note>{t('time.weekOf', { day: longDay(me.language, s.week) })}. {new Intl.ListFormat(me.language).format([...new Set(lines.map((l) => l.work))])}</Note>
              </div>
              <Decide sheet={s.id} version={s.version} canAsk={!s.gone} />
            </Card>
          )
        })}
      </Grid>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Note>{done.people ? t('time.already', { count: done.people, hours: hoursOf(me.language, done.minutes) }) : ''}</Note>
        <a download href="/team/api/hours" className="inline-flex min-h-[52px] items-center rounded-full border border-white/20 px-6 font-semibold hover:border-white/50">{t('time.download')}</a>
      </div>
    </>
  )
}
