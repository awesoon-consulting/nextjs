import { Single } from '@/src/components/team/Art'
import { Back, Card, Door, Grid, Note, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function Leads() {
  const { me, data } = await read('lead.read', (t) => t<{ id: number; company: string; status: 'new' | 'called' | 'booked' | 'not_fit'; who: string | null; mine: boolean }[]>`
    select l.id, l.company, l.status, split_part(p.full_name, ' ', 1) as who, coalesce(l.assignee_id = team_private.me(), false) as mine
    from team.visible_leads() l left join team.person p on p.id = l.assignee_id order by array_position(array['new', 'called', 'booked', 'not_fit'], l.status), l.created_at desc limit 200`)
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/work">{t('nav.work')}</Back>
      <Title>{t('leads.count', { count: data.length })}</Title>
      {data.length === 0 && <Card><Note>{t('leads.none')}</Note></Card>}
      <Grid min={380}>
        {data.map((l) => (
          <Door key={l.id} href={`/team/leads/${l.id}`} art={<Single tone={l.status === 'new' ? 'warm' : l.status === 'not_fit' ? 'dim' : 'lit'} height={170} />} title={l.company} note={[t(`leads.state.${l.status}`), l.mine ? t('leads.yours') : l.who && t('leads.with', { name: l.who })].filter(Boolean).join('. ')} />
        ))}
      </Grid>
    </>
  )
}
