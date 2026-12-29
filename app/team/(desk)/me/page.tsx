import { Do } from '@/src/components/team/Actions'
import { Pillars, Slabs } from '@/src/components/team/Art'
import LanguagePicker from '@/src/components/team/LanguagePicker'
import { Back, ButtonLink, Card, Door, Face, Grid, Heading, Note, Row, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { signOut } from '@/src/lib/team/door-actions'
import { inboxesOn } from '@/src/lib/team/env'
import { read } from '@/src/lib/team/session'

export default async function Me() {
  const { me, data } = await read('me.read', async (t, m) => (await t<{ email: string; owners: number }[]>`
    select personal_email as email, (select count(*)::int from team.person where role = 'owner' and status = 'active') as owners from team.person_private where person_id = ${m.id}`)[0])
  const t = teamCopy(me.language)
  const owner = me.role === 'owner'
  return (
    <>
      {owner && <Back href="/team/settings">{t('nav.settings')}</Back>}
      <div className="flex flex-wrap items-center gap-9">
        <Face name={me.name} owner={owner} size={160} />
        <div className="flex min-w-0 flex-col gap-3.5">
          <Title>{me.name}</Title>
          {inboxesOn() && me.address && <p className="break-all font-heading text-[clamp(20px,2.4vw,28px)] font-semibold">{me.address.split('@')[0]}<span className="text-[#7D9CCB]">@awesoontechnologies.com</span></p>}
          <p className="text-[#A3A3A3]">{t('me.signsIn', { email: data.email })}</p>
        </div>
      </div>
      <Grid min={360}>
        <Door href="/team/me/emails" art={<Slabs count={4} lit={2} height={200} />} title={t('me.emails')} note={t('me.emailsNote')} />
        <Card className="flex flex-col gap-5"><Heading>{t('me.language')}</Heading><Note>{t('me.languageNote')}</Note><LanguagePicker language={me.language} /></Card>
        {owner && <Door href="/team/me/authenticator" art={<Pillars count={2} tone="white" height={200} />} title={t('me.phone')} note={t('me.phoneNote')} />}
      </Grid>
      {owner && data.owners === 1 && (
        <Card className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl"><Note>{t('me.onlyOwner')}</Note></div>
          <ButtonLink href="/team/people/invite" look="quiet">{t('me.addOwner')}</ButtonLink>
        </Card>
      )}
      <Row>
        <Do action={signOut} input={'me' as const} look="quiet">{t('me.signOut')}</Do>
        <ButtonLink href="/team/me/sign-out" look="quiet">{t('me.signOutAll')}</ButtonLink>
      </Row>
    </>
  )
}
