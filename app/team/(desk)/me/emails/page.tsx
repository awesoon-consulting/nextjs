import EmailChoices, { type Choices } from '@/src/components/team/EmailChoices'
import { Back, Note, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { read } from '@/src/lib/team/session'

export default async function Emails() {
  const { me, data } = await read('me.read', async (t, m) => (await t<Choices[]>`select new_mail, tasks, hours, owner_morning from team.notice_setting where person_id = ${m.id}`)[0])
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/me">{t('me.title')}</Back>
      <Top title={t('me.emails')} note={t('me.emailsWhere')} />
      <EmailChoices now={{ ...data }} role={me.role} inbox={inboxesOn() && Boolean(me.address)} />
      <Note>{t('me.always')}</Note>
    </>
  )
}
