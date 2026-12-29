import { Meter, Pillars, Slabs } from '@/src/components/team/Art'
import { Door, Grid, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { read } from '@/src/lib/team/session'

export default async function Settings() {
  const { me, data } = await read('settings.read', async (t) => ({
    shared: await t<{ address: string }[]>`select address from team.mailbox where kind = 'shared' and status <> 'archived' order by address`,
    mail: (await t<{ sent_today: number; daily_limit: number; stopped: boolean }[]>`select sent_today, daily_limit, stopped from team.mail_health()`)[0],
  }))
  const t = teamCopy(me.language)
  const { shared, mail } = data
  return (
    <>
      <Title>{t('nav.settings')}</Title>
      <Grid min={400}>
        <Door href="/team/me" art={<Pillars count={1} tone="white" height={220} />} title={t('me.title')} note={t('settings.meNote')} />
        {inboxesOn() && <Door href="/team/settings/shared" art={<Slabs count={Math.max(2, shared.length)} lit={shared.length} height={220} />} title={t('settings.shared')} note={shared.length ? new Intl.ListFormat(me.language).format(shared.map((s) => s.address.split('@')[0])) : t('settings.sharedNone')} />}
        {inboxesOn() && <Door href="/team/settings/sending" art={<Meter part={mail.sent_today / Math.max(1, mail.daily_limit)} height={220} />} title={t('settings.sending')} note={mail.stopped ? t('settings.stopped') : t('settings.sent', { sent: mail.sent_today, limit: mail.daily_limit })} tone={mail.stopped ? 'warn' : undefined} />}
        <Door href="/team/settings/sign-in" art={<Pillars count={3} height={220} />} title={t('settings.signIn')} note={t('settings.signInNote')} />
        <Door href="/team/settings/log" art={<Slabs count={8} height={220} />} title={t('settings.log')} note={t('settings.logNote')} />
      </Grid>
    </>
  )
}
