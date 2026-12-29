import { notFound } from 'next/navigation'
import GiveMail from '@/src/components/team/GiveMail'
import MailView from '@/src/components/team/MailView'
import { Back, Card, Note } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { fileSize, moment } from '@/src/lib/team/format'
import { loadMessages } from '@/src/lib/team/mail-read'
import { read } from '@/src/lib/team/session'

export default async function Unclaimed({ params }: PageProps<'/team/inbox/unclaimed/[id]'>) {
  if (!inboxesOn()) notFound()
  const { id } = await params
  const { me, data } = await read('mail.claim', async (t, m) => {
    const [row] = await t<{ who: string; subject: string; at: Date; address: string; hidden: boolean }[]>`select who, subject, at, address, hidden from team.unclaimed() where id = ${id}`
    if (!row) notFound()
    const [mail] = row.hidden ? [] : await loadMessages(t, m, { delivery: id })
    const boxes = await t<{ id: string; address: string }[]>`select b.id, b.address from team.mailbox b where b.status <> 'archived' and exists (select 1 from team.mailbox_access a where a.mailbox_id = b.id)
      and not (${row.hidden} and exists (select 1 from team.mailbox_access a where a.mailbox_id = b.id and a.person_id = ${m.id})) order by b.kind, b.address`
    return { row, mail, boxes }
  })
  const t = teamCopy(me.language)
  const { row, mail, boxes } = data
  return (
    <>
      <Back href="/team/inbox?view=unclaimed">{t('inbox.view.unclaimed')}</Back>
      <Card className="flex flex-col gap-8">
        <h1 className="break-words font-heading text-[clamp(28px,3vw,36px)] font-semibold leading-tight">{row.hidden ? t('inbox.hiddenCopy') : row.subject || t('inbox.noSubject')}</h1>
        <div className="[overflow-wrap:anywhere]"><Note>{row.hidden ? t('inbox.hiddenNote', { who: row.who, when: moment(me.language, row.at, me.timeZone) }) : t('inbox.nobodyHas', { address: row.address })}</Note></div>
        {mail && <MailView mail={mail} when={moment(me.language, mail.at, me.timeZone)} size={Object.fromEntries(mail.files.map((f) => [f.id, fileSize(me.language, f.bytes)]))} />}
        <GiveMail delivery={id} boxes={[...boxes]} />
      </Card>
    </>
  )
}
