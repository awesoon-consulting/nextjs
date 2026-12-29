import { Do } from '@/src/components/team/Actions'
import { Pillars } from '@/src/components/team/Art'
import { Back, Card, Grid, Heading, Note, Row, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { signOut } from '@/src/lib/team/door-actions'
import { setSetting } from '@/src/lib/team/people-actions'
import { read } from '@/src/lib/team/session'

export default async function SignInRules() {
  const { me, data } = await read('settings.read', async (t) => (await t<{ paused: boolean }[]>`select dashboard_paused as paused from team.setting`)[0])
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/settings">{t('nav.settings')}</Back>
      <Title>{t('settings.signIn')}</Title>
      <Grid min={380}>
        <Card className="flex flex-col gap-4"><Pillars count={1} tone="white" height={220} /><Heading>{t('people.owners')}</Heading><Note>{t('settings.ownersRule')}</Note></Card>
        <Card className="flex flex-col gap-4"><Pillars count={3} height={220} /><Heading>{t('settings.everyone')}</Heading><Note>{t('settings.everyoneRule')}</Note></Card>
      </Grid>
      {data.paused && <Note tone="warn">{t('settings.closedNow')}</Note>}
      <Row>
        <Do action={signOut} input={'everyone' as const} look="danger" sure={t('settings.outSure')}>{t('settings.outAll')}</Do>
        <Do key={String(data.paused)} action={setSetting} input={{ name: 'dashboard_paused' as const, value: data.paused ? 0 : 1 }} look="quiet" sure={data.paused ? undefined : t('settings.closeSure')}>{data.paused ? t('settings.open') : t('settings.close')}</Do>
      </Row>
    </>
  )
}
