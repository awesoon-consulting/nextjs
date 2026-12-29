import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Back, ButtonLink, Card, Face, Grid, Note, Title, cardClass } from '@/src/components/team/ui'
import type { Role } from '@/src/lib/team/can'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { read } from '@/src/lib/team/session'

const GROUPS: Record<string, Role> = { owners: 'owner', staff: 'staff', subcontractors: 'subcontractor' }

export default async function Group({ params }: PageProps<'/team/people/[group]'>) {
  const { group } = await params
  const role = Object.hasOwn(GROUPS, group) ? GROUPS[group] : null
  const { me, data } = await read('people.read', async (t) => {
    if (!role) notFound()
    return t<{ id: string; name: string; job_title: string | null; status: string; address: string | null; inbox: string | null }[]>`
      select d.id, d.name, d.job_title, d.status, d.address, b.status as inbox from team.directory() d left join team.mailbox b on b.holder_id = d.id where d.role = ${role} order by (d.status = 'invited'), d.name`
  })
  const t = teamCopy(me.language)
  const state = (p: (typeof data)[number]) =>
    p.status === 'invited' ? { text: t('people.notJoined'), color: '#E3A84A' } : p.status === 'paused' ? { text: t('people.paused'), color: '#E3A84A' } : inboxesOn() && p.inbox === 'paused' ? { text: t('people.inboxPaused'), color: '#E3A84A' } : inboxesOn() && p.address ? { text: t('people.inboxOn'), color: '#4ADE80' } : { text: t('people.active'), color: '#4ADE80' }
  return (
    <>
      <Back href="/team/people">{t('nav.people')}</Back>
      <Title>{t(`people.${group as 'staff'}`)}</Title>
      {data.length === 0 && <Card className="flex flex-col items-start gap-6"><Note>{t('people.empty')}</Note><ButtonLink href="/team/people/invite">+ {t('people.invite')}</ButtonLink></Card>}
      <Grid>
        {data.map((p) => {
          const s = state(p)
          return (
            <Link key={p.id} href={p.id === me.id ? '/team/me' : `/team/people/person/${p.id}`} className={`${cardClass} flex min-w-0 flex-col gap-3.5 p-6 hover:border-white/25 sm:p-10`}>
              <Face name={p.name} owner={role === 'owner'} size={120} />
              <span className="pt-4 font-heading text-[28px] font-semibold leading-tight">{p.name}</span>
              {p.job_title && <span className="text-[17px] text-[#D4D4D4]">{p.job_title}</span>}
              {inboxesOn() && (p.address ? <span className="break-all text-xl font-semibold text-[#7D9CCB]">{p.address.split('@')[0]}@</span> : <span className="text-[#A3A3A3]">{t('people.noInbox')}</span>)}
              <span className="inline-flex items-center gap-2 text-[#D4D4D4]"><span aria-hidden="true" className="size-2 rounded-full" style={{ background: s.color }} />{s.text}</span>
            </Link>
          )
        })}
      </Grid>
    </>
  )
}
