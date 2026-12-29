import { notFound } from 'next/navigation'
import { Do } from '@/src/components/team/Actions'
import { Meter } from '@/src/components/team/Art'
import { Back, Hero, Note, Row, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { setSetting } from '@/src/lib/team/people-actions'
import { inboxesOn } from '@/src/lib/team/env'
import { read } from '@/src/lib/team/session'

export default async function Sending() {
  if (!inboxesOn()) notFound()
  const { me, data } = await read('settings.read', async (t) => (await t<{ sent_today: number; daily_limit: number; stopped: boolean; stuck: number }[]>`select sent_today, daily_limit, stopped, stuck from team.mail_health()`)[0])
  const t = teamCopy(me.language)
  const values = { sent: data.sent_today, limit: data.daily_limit }
  return (
    <>
      <Back href="/team/settings">{t('nav.settings')}</Back>
      <Hero art={<Meter part={data.sent_today / Math.max(1, data.daily_limit)} tone={data.stopped ? 'warm' : 'lit'} height={280} label={t('settings.sent', values)} />}>
        <Title small>{data.stopped ? t('settings.stopped') : t('settings.sent', values)}</Title>
        <Note>{data.stopped ? t('settings.stoppedNote') : t('settings.sendingNote')}</Note>
        {data.stuck > 0 && <Note tone="warn">{t('settings.stuck', { count: data.stuck })}</Note>}
        <Row>
          {data.stopped ? (
            <Do key="go" action={setSetting} input={{ name: 'mail_paused' as const, value: 0 }}>{t('settings.startMail')}</Do>
          ) : (
            <Do key="stop" action={setSetting} input={{ name: 'mail_paused' as const, value: 1 }} look="danger" sure={t('settings.stopSure')}>{t('settings.stopMail')}</Do>
          )}
        </Row>
      </Hero>
    </>
  )
}
