import { notFound } from 'next/navigation'
import Composer from '@/src/components/team/Composer'
import { Back, Card, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { loadBoxes, loadDraft } from '@/src/lib/team/mail-read'
import { read } from '@/src/lib/team/session'

export default async function NewMail({ searchParams }: PageProps<'/team/inbox/new'>) {
  if (!inboxesOn()) notFound()
  const { draft: id, to } = await searchParams
  const { me, data } = await read('mail.write', async (t, m) => ({ boxes: await loadBoxes(t, m), draft: typeof id === 'string' ? await loadDraft(t, m, { draft: id }) : null }))
  const from = data.boxes.filter((b) => b.can_send && b.status === 'active').map((b) => ({ id: b.id, address: b.address }))
  if (!from.length || (id && !data.draft)) notFound()
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/inbox">{t('nav.inbox')}</Back>
      <Title>{t('inbox.write')}</Title>
      <Card className="max-w-3xl"><Composer from={from} draft={data.draft} to={typeof to === 'string' ? [to] : []} next="/team/inbox?view=sent" /></Card>
    </>
  )
}
