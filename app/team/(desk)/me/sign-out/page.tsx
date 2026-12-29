import { Do } from '@/src/components/team/Actions'
import { Single } from '@/src/components/team/Art'
import { Back, Hero, Note, Row, Title } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { signOut } from '@/src/lib/team/door-actions'
import { moment } from '@/src/lib/team/format'
import { read } from '@/src/lib/team/session'

export default async function SignOutAll() {
  const { me, data } = await read('me.read', (t) => t<{ id: string; created_at: Date; last_seen_at: Date }[]>`select id, created_at, last_seen_at from team.session where ended_at is null order by last_seen_at desc`)
  const t = teamCopy(me.language)
  return (
    <>
      <Back href="/team/me">{t('me.title')}</Back>
      <Hero art={<Single height={280} />}>
        <Title small>{t('me.places', { count: data.length })}</Title>
        <Note>{t('me.placesNote')}</Note>
        <ul className="flex flex-col gap-1 text-[#D4D4D4]">{data.slice(0, 5).map((s) => <li key={s.id}>{t('me.lastUsed', { when: moment(me.language, s.last_seen_at, me.timeZone) })}{s.id === me.claims.session_id ? `, ${t('me.thisOne')}` : ''}</li>)}</ul>
        <Row><Do action={signOut} input={'mine' as const} look="danger">{t('me.signOutAll')}</Do></Row>
      </Hero>
    </>
  )
}
