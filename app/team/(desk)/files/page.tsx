import { Slabs } from '@/src/components/team/Art'
import { Back, Card, Door, Grid, Note, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function Files() {
  const { me, data } = await read('project.read', (t) => t<{ id: string; name: string; files: number }[]>`
    select p.id, p.name, count(f.id)::int as files from team.project p left join team.file f on f.project_id = p.id where p.status <> 'archived' group by p.id order by files desc, p.name`)
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/work">{t('nav.work')}</Back>
      <Title>{t('files.title')}</Title>
      {data.length === 0 && <Card><Note>{t('files.noProjects')}</Note></Card>}
      <Grid min={300}>
        {data.map((p) => <Door key={p.id} href={`/team/projects/${p.id}/files`} art={<Slabs count={Math.max(1, Math.min(p.files, 8))} lit={Math.min(p.files, 8)} height={230} />} title={p.name} note={t('files.count', { count: p.files })} />)}
      </Grid>
    </>
  )
}
