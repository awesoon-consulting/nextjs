import { Bars, Blocks, Pillars, Single, Slabs, Steps } from '@/src/components/team/Art'
import { Door, Grid, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { hoursOf, mondayOf, today } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'

export default async function Work() {
  const { me, data } = await read('project.read', async (t, m) => ({
    projects: await t<{ id: string; name: string; total: number; done: number; late: boolean }[]>`
      select p.id, p.name, count(k.id) filter (where k.status <> 'cancelled')::int as total, count(k.id) filter (where k.status = 'done')::int as done,
        coalesce(p.due_on < ${today(m.timeZone)}::date, false) as late
      from team.project p left join team.task k on k.project_id = p.id where p.status in ('planned', 'active') group by p.id order by p.due_on nulls last, p.name`,
    leads: await t<{ id: number; company: string; status: string }[]>`select id, company, status from team.visible_leads() where status in ('new', 'called') order by created_at desc`,
    files: (await t<{ n: number }[]>`select count(*)::int as n from team.file`)[0],
    waiting: (await t<{ minutes: number }[]>`select coalesce(sum(e.minutes), 0)::int as minutes from team.time_entry e join team.timesheet s on s.id = e.timesheet_id where s.status = 'submitted' and ${m.role === 'owner'}`)[0].minutes,
    week: (await t<{ minutes: number }[]>`select coalesce(sum(e.minutes), 0)::int as minutes from team.time_entry e join team.timesheet s on s.id = e.timesheet_id where s.person_id = ${m.id} and s.week_start = ${mondayOf(today(m.timeZone))}`)[0].minutes,
    people: (await t<{ n: number }[]>`select count(*)::int as n from team.directory() where status = 'active'`)[0].n,
  }))
  const t = teamCopy(me.language)
  const { projects, leads, files } = data
  const late = projects.filter((p) => p.late).length
  const fresh = leads.filter((l) => l.status === 'new').length
  const leadNote = fresh ? t('work.leadsNew', { count: fresh }) : t('work.leadsNone')
  if (me.role === 'owner')
    return (
      <>
        <Title>{t('nav.work')}</Title>
        <Grid min={400}>
          <Door href="/team/projects" art={<Steps height={220} />} title={t('projects.title')} note={`${t('work.moving', { count: projects.length })}${late ? `. ${t('work.late', { count: late })}` : ''}`} tone={late ? 'warn' : undefined} />
          <Door href="/team/leads" art={<Single tone={fresh ? 'warm' : 'lit'} height={220} />} title={t('leads.title')} note={leadNote} />
          <Door href="/team/time/approve" art={<Bars values={[7, 8, 8, 6, 2]} tone={data.waiting ? 'lit' : 'dim'} height={220} />} title={t('time.title')} note={data.waiting ? t('home.approve', { hours: hoursOf(me.language, data.waiting) }) : t('time.nothing')} />
          <Door href="/team/files" art={<Slabs count={5} lit={Math.min(files.n, 5)} height={220} />} title={t('files.title')} note={t('work.files', { count: files.n })} />
        </Grid>
      </>
    )
  return (
    <>
      <Title>{t('work.yours')}</Title>
      <Grid min={400}>
        {projects.map((p) => (
          <Door key={p.id} href={`/team/projects/${p.id}`} art={<Blocks done={p.done} total={p.total} height={230} />} title={p.name} note={t('projects.done', { done: p.done, total: p.total })} />
        ))}
        {leads.length > 0 && <Door href={leads.length === 1 ? `/team/leads/${leads[0].id}` : '/team/leads'} art={<Single tone={fresh ? 'warm' : 'lit'} height={230} />} title={t('work.leads', { count: leads.length })} note={leads[0].company} />}
        <Door href="/team/time" art={<Bars values={[8, 8, 8, 6, 0]} height={230} />} title={t('time.yours')} note={t('time.thisWeek', { hours: hoursOf(me.language, data.week) })} />
        <Door href="/team/directory" art={<Pillars count={3} height={230} />} title={t('directory.title')} note={t('directory.note', { count: data.people })} />
      </Grid>
    </>
  )
}
