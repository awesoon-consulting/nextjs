import Link from 'next/link'
import { Blocks } from '@/src/components/team/Art'
import { Back, ButtonLink, Card, Grid, Note, Top, cardClass } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { dueLabel, today } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'

export default async function Projects() {
  const { me, data } = await read('project.read', (t) => t<{ id: string; name: string; status: string; due: string | null; total: number; done: number; next: string | null }[]>`
    select p.id, p.name, p.status, to_char(p.due_on, 'YYYY-MM-DD') as due, count(k.id) filter (where k.status <> 'cancelled')::int as total, count(k.id) filter (where k.status = 'done')::int as done,
      (select n.title from team.task n where n.project_id = p.id and n.status not in ('done', 'cancelled') order by n.due_on nulls last, n.created_at limit 1) as next
    from team.project p left join team.task k on k.project_id = p.id where p.status <> 'archived' group by p.id order by (p.status = 'done'), p.due_on nulls last, p.name`)
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/work">{t('nav.work')}</Back>
      <Top title={t('projects.title')} note={t('projects.note')} action={me.role === 'owner' && <ButtonLink href="/team/projects/new">+ {t('projects.new')}</ButtonLink>} />
      {data.length === 0 && <Card><Note>{t('projects.none')}</Note></Card>}
      <Grid min={300}>
        {data.map((p) => {
          const due = p.status === 'done' ? null : dueLabel(t, me.language, p.due, today(me.timeZone))
          return (
            <Link key={p.id} href={`/team/projects/${p.id}`} className={`${cardClass} flex min-w-0 flex-col gap-3.5 p-6 hover:border-white/25 sm:p-9`}>
              <Blocks done={p.done} total={p.total} height={260} />
              <span className="pt-3 font-heading text-[28px] font-semibold leading-tight">{p.name}</span>
              <span className="text-[17px] leading-normal text-[#D4D4D4]">{t('projects.done', { done: p.done, total: p.total })}{p.next ? `. ${t('projects.next', { title: p.next })}` : ''}</span>
              <span className={`mt-auto pt-3 text-[17px] font-semibold ${due?.urgent ? 'text-[#E3A84A]' : 'text-[#7D9CCB]'}`}>{p.status === 'done' ? t('projects.finished') : p.status === 'paused' ? t('projects.paused') : due?.text}</span>
            </Link>
          )
        })}
      </Grid>
    </>
  )
}
