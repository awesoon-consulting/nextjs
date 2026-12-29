import { notFound } from 'next/navigation'
import GiveMail from '@/src/components/team/GiveMail'
import MailView from '@/src/components/team/MailView'
import { Back, Card, Note } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn, MAIL_DOMAIN } from '@/src/lib/team/env'
import { fileSize, moment } from '@/src/lib/team/format'
import { loadMessages } from '@/src/lib/team/mail-read'
import { read } from '@/src/lib/team/session'

export default async function Unclaimed({ params }: PageProps<'/team/inbox/unclaimed/[id]'>) {
  if (!inboxesOn()) notFound()
  const { id } = await params
  const { me, data } = await read('mail.claim', async (t, m) => {
    const [mail] = await loadMessages(t, m, { delivery: id })
    if (!mail) notFound()
    return { mail, boxes: await t<{ id: string; address: string }[]>`select b.id, b.address from team.mailbox b where b.status <> 'archived' and exists (select 1 from team.mailbox_access a where a.mailbox_id = b.id) order by b.kind, b.address` }
  })
  const t = teamCopy(me.language)
  const { mail, boxes } = data
  return (
    <>
      <Back href="/team/inbox?view=unclaimed">{t('inbox.view.unclaimed')}</Back>
      <Card className="flex flex-col gap-8">
        <h1 className="break-words font-heading text-[clamp(28px,3vw,36px)] font-semibold leading-tight">{mail.subject || t('inbox.noSubject')}</h1>
        <div className="[overflow-wrap:anywhere]"><Note>{mail.address.endsWith(`@${MAIL_DOMAIN}`) ? t('inbox.nobodyHas', { address: mail.address }) : t('inbox.hiddenCopy')}</Note></div>
        <MailView mail={mail} when={moment(me.language, mail.at, me.timeZone)} size={Object.fromEntries(mail.files.map((f) => [f.id, fileSize(me.language, f.bytes)]))} />
        <GiveMail delivery={id} boxes={[...boxes]} />
      </Card>
    </>
  )
}
