import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Back, ButtonLink, Card, Face, Grid, Note, Row, Top, cardClass } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { dueLabel, today } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'

const STAGES = ['doing', 'todo', 'client', 'done'] as const
type Stage = (typeof STAGES)[number]
const stageOf = (status: string): Stage => (status === 'review' ? 'doing' : (status as Stage))

export default async function Tasks({ params, searchParams }: PageProps<'/team/projects/[id]/tasks'>) {
  const { id } = await params
  const wanted = (await searchParams).stage
  const { me, data } = await read('project.read', async (t) => {
    const [project] = await t<{ name: string }[]>`select name from team.project where id = ${id}`
    if (!project) notFound()
    const tasks = await t<{ id: string; title: string; status: string; due: string | null; who: string | null; owner: boolean }[]>`
      select k.id, k.title, k.status, to_char(k.due_on, 'YYYY-MM-DD') as due, p.full_name as who, coalesce(p.role = 'owner', false) as owner
      from team.task k left join team.person p on p.id = k.assignee_id where k.project_id = ${id} and k.status <> 'cancelled' order by k.due_on nulls last, k.created_at`
    return { project, tasks }
  })
  const t = teamCopy(me.language)
  const has = (s: Stage) => data.tasks.filter((x) => stageOf(x.status) === s)
  const stage = STAGES.find((s) => s === wanted) ?? STAGES.find((s) => has(s).length) ?? 'todo'
  return (
    <>
      <Back href={`/team/projects/${id}`}>{data.project.name}</Back>
      <Top title={t('task.many')} action={<ButtonLink href={`/team/projects/${id}/tasks/new`}>+ {t('task.add')}</ButtonLink>} />
      <Row>
        {STAGES.map((s) => (
          <Link key={s} href={`?stage=${s}`} replace scroll={false} aria-current={s === stage ? 'true' : undefined} className="inline-flex min-h-[52px] items-center rounded-full border border-white/20 px-6 font-semibold hover:border-white/50 aria-[current]:border-[#7D9CCB] aria-[current]:bg-[#17304F]">
            {t(`task.stage.${s}`)} {has(s).length > 0 && <span className="pl-2 text-[#A3A3A3]">{has(s).length}</span>}
          </Link>
        ))}
      </Row>
      {has(stage).length === 0 && <Card><Note>{t('task.noneHere')}</Note></Card>}
      <Grid min={300}>
        {has(stage).map((x) => {
          const due = x.status === 'done' ? null : dueLabel(t, me.language, x.due, today(me.timeZone))
          return (
            <Link key={x.id} href={`/team/tasks/${x.id}`} className={`${cardClass} flex flex-col gap-7 p-8 hover:border-white/25`}>
              <span className="font-heading text-2xl font-semibold leading-snug">{x.title}</span>
              <span className={`mt-auto flex items-center justify-between text-[17px] ${due?.urgent || x.status === 'review' ? 'text-[#E3A84A]' : 'text-[#A3A3A3]'}`}>
                {x.who ? <Face name={x.who} owner={x.owner} size={48} /> : <span>{t('task.nobody')}</span>}
                {x.status === 'review' ? t('task.toCheck') : due?.text}
              </span>
            </Link>
          )
        })}
      </Grid>
    </>
  )
}
