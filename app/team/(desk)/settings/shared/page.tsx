import { notFound } from 'next/navigation'
import SharedBox from '@/src/components/team/SharedBox'
import { Back, ButtonLink, Card, Grid, Note, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { read } from '@/src/lib/team/session'

export default async function Shared() {
  if (!inboxesOn()) notFound()
  const { me, data } = await read('settings.read', async (t) => ({
    boxes: await t<{ id: string; address: string; readers: string[] }[]>`
      select b.id, b.address, coalesce(array_agg(a.person_id::text) filter (where a.person_id is not null), '{}') as readers from team.mailbox b
      left join team.mailbox_access a on a.mailbox_id = b.id where b.kind = 'shared' and b.status <> 'archived' group by b.id order by b.address`,
    people: await t<{ id: string; name: string; owner: boolean }[]>`select id, name, role = 'owner' as owner from team.directory() where status = 'active' and role in ('owner', 'staff') order by name`,
  }))
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/settings">{t('nav.settings')}</Back>
      <Top title={t('settings.shared')} note={t('settings.sharedNote')} action={<ButtonLink href="/team/settings/shared/new">+ {t('settings.newShared')}</ButtonLink>} />
      {data.boxes.length === 0 && <Card><Note>{t('settings.sharedNone')}</Note></Card>}
      <Grid min={380}>{data.boxes.map((b) => <SharedBox key={b.id} id={b.id} address={b.address} readers={b.readers} people={[...data.people]} />)}</Grid>
    </>
  )
}
