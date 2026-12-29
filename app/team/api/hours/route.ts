import { download } from '@/src/lib/team/csv'

export const dynamic = 'force-dynamic'

export const GET = () =>
  download('time.decide', 'awesoon-approved-hours.csv', async (t) => {
    const rows = await t`
      select p.full_name, to_char(s.week_start, 'YYYY-MM-DD') as week, to_char(e.work_date, 'YYYY-MM-DD') as day, r.name as project, k.title as task, round(e.minutes / 60.0, 2)::text as hours
      from team.time_entry e join team.timesheet s on s.id = e.timesheet_id join team.person p on p.id = s.person_id join team.project r on r.id = e.project_id left join team.task k on k.id = e.task_id
      where s.status = 'approved' order by s.week_start desc, p.full_name, e.work_date`
    return [['Person', 'Week of', 'Day', 'Project', 'Task', 'Hours'], ...rows.map((r) => [r.full_name, r.week, r.day, r.project, r.task, r.hours])]
  })
