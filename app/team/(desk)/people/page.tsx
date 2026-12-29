import { Pillars } from '@/src/components/team/Art'
import { ButtonLink, Door, Grid, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { read } from '@/src/lib/team/session'

export default async function People() {
  const { me, data } = await read('people.read', (t) => t<{ role: string; n: number }[]>`select role, count(*)::int as n from team.directory() group by role`)
  const t = teamCopy(me.language)
  const count = (role: string) => data.find((x) => x.role === role)?.n ?? 0
  return (
    <>
      <Top title={t('nav.people')} note={t('people.note')} action={<ButtonLink href="/team/people/invite">+ {t('people.invite')}</ButtonLink>} />
      <Grid>
        <Door href="/team/people/owners" art={<Pillars count={count('owner')} tone="white" height={280} />} title={t('people.owners')} note={`${t('people.count', { count: count('owner') })} ${t('people.ownersNote')}`} />
        <Door href="/team/people/staff" art={<Pillars count={count('staff')} height={280} />} title={t('people.staff')} note={`${t('people.count', { count: count('staff') })} ${t('people.staffNote')}`} />
        <Door href="/team/people/subcontractors" art={<Pillars count={count('subcontractor')} tone="deep" height={280} />} title={t('people.subcontractors')} note={`${t('people.count', { count: count('subcontractor') })} ${t('people.subcontractorsNote')}`} />
      </Grid>
    </>
  )
}
