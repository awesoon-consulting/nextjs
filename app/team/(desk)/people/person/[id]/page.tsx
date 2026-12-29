import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Do } from '@/src/components/team/Actions'
import { Pillars } from '@/src/components/team/Art'
import MakeInbox from '@/src/components/team/MakeInbox'
import { Back, Card, Face, Grid, Heading, Hero, Note, Row, Title, cardClass } from '@/src/components/team/ui'
import type { Role } from '@/src/lib/team/can'
import { inboxesOn } from '@/src/lib/team/env'
import { teamCopy } from '@/src/lib/team/copy'
import { daysBetween, longDay, today } from '@/src/lib/team/format'
import { cancelInvite, resendInvite, setInboxPaused, setPaused } from '@/src/lib/team/people-actions'
import { read } from '@/src/lib/team/session'

const GROUP: Record<Role, string> = { owner: 'owners', staff: 'staff', subcontractor: 'subcontractors' }

export default async function Person({ params }: PageProps<'/team/people/person/[id]'>) {
  const { id } = await params
  const { me, data } = await read('people.read', async (t, m) => {
    const [person] = await t<{ id: string; name: string; job_title: string | null; role: Role; status: string; email: string; box: string | null; address: string | null; inbox: string | null }[]>`
      select p.id, p.full_name as name, p.job_title, p.role, p.status, x.personal_email as email, b.id as box, b.address, b.status as inbox
      from team.person p join team.person_private x on x.person_id = p.id left join team.mailbox b on b.holder_id = p.id where p.id = ${id} and p.status <> 'removed'`
    if (!person) notFound()
    if (person.id === m.id) redirect('/team/me')
    const [invite] = await t<{ expires: string; days: number; expired: boolean }[]>`
      select to_char(expires_at at time zone ${m.timeZone}, 'YYYY-MM-DD') as expires, extract(day from now() - created_at)::int as days, expires_at < now() as expired from team.invite where person_id = ${id} and accepted_at is null and cancelled_at is null`
    const [work] = await t<{ projects: number; tasks: number; leads: number }[]>`
      select (select count(*)::int from team.project_member where person_id = ${id}) as projects,
        (select count(*)::int from team.task where assignee_id = ${id} and status not in ('done', 'cancelled')) as tasks,
        (select count(*)::int from team.lead_assignment where person_id = ${id}) as leads`
    return { person, invite, work }
  })
  const t = teamCopy(me.language)
  const { person, invite, work } = data
  const first = person.name.split(' ')[0]
  const back = <Back href={`/team/people/${GROUP[person.role]}`}>{t(`people.${GROUP[person.role] as 'staff'}`)}</Back>
  const tile = `${cardClass} flex min-w-0 flex-col items-start gap-3 p-8`

  if (person.status === 'invited') {
    const left = invite ? daysBetween(today(me.timeZone), invite.expires) : 0
    return (
      <>
        {back}
        <Hero art={<Pillars count={1} tone="dim" height={300} />}>
          <Title small>{person.name}</Title>
          <Note>{t('people.waiting', { email: person.email })} {!invite || invite.expired ? t('people.expired') : t('people.worksUntil', { day: longDay(me.language, invite.expires), count: left })}</Note>
          {inboxesOn() && person.address && <p className="break-all text-xl font-semibold text-[#7D9CCB]">{person.address}</p>}
          <Row>
            <Do action={resendInvite} input={{ person: id }} done={t('people.sentAgain')}>{t('people.sendAgain')}</Do>
            <Do action={cancelInvite} input={{ person: id }} look="quiet" sure={t('people.cancelSure', { name: first })} next={`/team/people/${GROUP[person.role]}`}>{t('people.cancel')}</Do>
          </Row>
        </Hero>
      </>
    )
  }
  const off = person.status === 'paused'
  return (
    <>
      {back}
      <div className="flex flex-wrap items-center gap-9">
        <Face name={person.name} owner={person.role === 'owner'} size={160} />
        <div className="flex min-w-0 flex-col gap-3.5">
          <Title>{person.name}</Title>
          {inboxesOn() && person.address && <p className="break-all font-heading text-[clamp(20px,2.4vw,28px)] font-semibold">{person.address.split('@')[0]}<span className="text-[#7D9CCB]">@awesoontechnologies.com</span></p>}
          <p className="text-[#A3A3A3]">{t('people.personal', { email: person.email })}</p>
          {off && <Note tone="warn">{t('people.pausedNote', { name: first })}</Note>}
        </div>
      </div>
      <Grid min={280}>
        {inboxesOn() && (
        <div className={tile}>
          <span className="text-[#A3A3A3]">{t('people.inbox')}</span>
          <Heading>{!person.address ? t('people.none') : person.inbox === 'paused' ? t('people.off') : t('people.on')}</Heading>
          {person.box ? (
            <>
              <p className="text-[#D4D4D4]">{person.inbox === 'paused' ? t('people.inboxOffNote') : t('people.inboxOnNote')}</p>
              <div className="mt-auto pt-3"><Do action={setInboxPaused} input={{ mailbox: person.box, paused: person.inbox !== 'paused' }} look="quiet">{person.inbox === 'paused' ? t('people.turnOn') : t('people.pauseInbox')}</Do></div>
            </>
          ) : (
            <MakeInbox person={id} name={person.name} />
          )}
        </div>
        )}
        <Link href={`/team/people/person/${id}/role`} className={`${tile} hover:border-white/25`}>
          <span className="text-[#A3A3A3]">{t('people.level')}</span>
          <Heading>{t(`role.${person.role}`)}</Heading>
          <p className="text-[#D4D4D4]">{t('people.levelNote')}</p>
        </Link>
        <Link href={`/team/people/person/${id}/work`} className={`${tile} hover:border-white/25`}>
          <span className="text-[#A3A3A3]">{t('people.work')}</span>
          <Heading>{person.role === 'staff' ? t('people.workCount', { projects: work.projects, tasks: work.tasks }) : t('people.taskCount', { count: work.tasks })}</Heading>
          <p className="text-[#D4D4D4]">{t('people.workNote')}</p>
        </Link>
      </Grid>
      <Card className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex max-w-xl flex-col gap-2">
          <Heading>{off ? t('people.backIn', { name: first }) : t('people.away', { name: first })}</Heading>
          <Note>{off ? t('people.backInNote') : t('people.awayNote')}</Note>
        </div>
        <Row>
          <Do action={setPaused} input={{ person: id, paused: !off }} look="quiet" sure={off ? undefined : t('people.pauseSure', { name: first })}>{off ? t('people.unpause') : t('people.pause')}</Do>
          <Link href={`/team/people/person/${id}/leave`} className="inline-flex min-h-[52px] items-center rounded-full border border-[#F87171]/45 px-6 font-semibold text-[#F87171] hover:border-[#F87171]">{t('people.leaving', { name: first })}</Link>
        </Row>
      </Card>
    </>
  )
}
