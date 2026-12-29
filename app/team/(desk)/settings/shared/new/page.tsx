import { notFound } from 'next/navigation'
import NewSharedBox from '@/src/components/team/NewSharedBox'
import { Back, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { read } from '@/src/lib/team/session'

export default async function NewShared() {
  if (!inboxesOn()) notFound()
  const { me, data } = await read('settings.edit', (t) => t<{ id: string; name: string; owner: boolean }[]>`select id, name, role = 'owner' as owner from team.directory() where status = 'active' and role in ('owner', 'staff') order by name`)
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/settings/shared">{t('settings.shared')}</Back>
      <Title>{t('settings.newShared')}</Title>
      <NewSharedBox people={[...data]} me={me.id} />
    </>
  )
}
