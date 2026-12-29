import { notFound } from 'next/navigation'
import { Choose } from '@/src/components/team/Actions'
import { Blocks, Pillars, Slabs } from '@/src/components/team/Art'
import { Back, ButtonLink, Door, Grid, Hero, Note, Row, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { dueLabel, today } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'
import { setProjectStatus } from '@/src/lib/team/work-actions'

export default async function Project({ params }: PageProps<'/team/projects/[id]'>) {
  const { id } = await params
  const { me, data } = await read('project.read', async (t) => {
    const [project] = await t<{ id: string; name: string; status: string; due: string | null; client: string | null }[]>`
      select p.id, p.name, p.status, to_char(p.due_on, 'YYYY-MM-DD') as due, x.client_name as client from team.project p left join team.project_private x on x.project_id = p.id where p.id = ${id}`
    if (!project) notFound()
    const tasks = await t<{ title: string; status: string }[]>`select title, status from team.task where project_id = ${id} and status <> 'cancelled' order by due_on nulls last, created_at`
    const people = await t<{ name: string }[]>`
      select split_part(p.full_name, ' ', 1) as name from team.person p where p.id in (select person_id from team.project_member where project_id = ${id}
        union select assignee_id from team.task where project_id = ${id} and status not in ('done', 'cancelled')) order by 1`
    const [{ files }] = await t<{ files: number }[]>`select count(*)::int as files from team.file where project_id = ${id}`
    return { project, tasks, people, files }
  })
  const t = teamCopy(me.language)
  const { project, tasks, people, files } = data
  const done = tasks.filter((x) => x.status === 'done').length
  const next = tasks.find((x) => x.status !== 'done')
  const due = project.status === 'done' ? null : dueLabel(t, me.language, project.due, today(me.timeZone))
  const owner = me.role === 'owner'
  const action = async (status: 'active' | 'paused' | 'done' | 'archived') => {
    'use server'
    return setProjectStatus({ project: id, status })
  }
  return (
    <>
      <Back href={owner ? '/team/projects' : '/team/work'}>{owner ? t('projects.title') : t('nav.work')}</Back>
      <Hero art={<Blocks done={done} total={tasks.length} height={340} label={t('projects.done', { done, total: tasks.length })} />}>
        <Title small>{project.name}</Title>
        <Note>{t('projects.done', { done, total: tasks.length })}{next ? `. ${t('projects.next', { title: next.title })}` : ''}</Note>
        {project.client && <Note>{t('projects.for', { client: project.client })}</Note>}
        {due && <Note tone={due.urgent ? 'warn' : undefined}>{due.text}</Note>}
        <Row><ButtonLink href={`/team/projects/${id}/tasks`}>{t('projects.seeTasks')}</ButtonLink></Row>
      </Hero>
      <Grid min={340}>
        <Door href={`/team/projects/${id}/files`} art={<Slabs count={4} lit={Math.min(files, 4)} height={180} />} title={t('files.title')} note={t('files.count', { count: files })} />
        <Door href={owner ? `/team/projects/${id}/people` : '/team/directory'} art={<Pillars count={people.length} height={180} />} title={t('nav.people')} note={people.length ? new Intl.ListFormat(me.language).format(people.map((p) => p.name)) : t('projects.nobody')} />
      </Grid>
      {owner && (
        <Choose
          label={t('projects.status')}
          value={project.status === 'planned' ? 'active' : (project.status as 'active')}
          action={action}
          options={(['active', 'paused', 'done', 'archived'] as const).map((value) => ({ value, label: t(`projects.state.${value}`) }))}
        />
      )}
    </>
  )
}
