import { notFound } from 'next/navigation'
import { Choose, Do } from '@/src/components/team/Actions'
import { Single } from '@/src/components/team/Art'
import GiveLead from '@/src/components/team/GiveLead'
import { Back, Card, Heading, Hero, Note, Row, Title } from '@/src/components/team/ui'
import { BUDGETS, TIMELINES } from '@/src/lib/leads/options'
import { canMove, type LeadStatus } from '@/src/lib/leads/store'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { moment } from '@/src/lib/team/format'
import { loadBoxes } from '@/src/lib/team/mail-read'
import { read } from '@/src/lib/team/session'
import { giveBackLead, setLeadStatus } from '@/src/lib/team/work-actions'

const STATES = ['new', 'called', 'booked', 'not_fit'] as const
type Row_ = { id: number; created_at: Date; name: string; company: string; email: string; phone: string | null; company_size: string | null; timeline: string | null; budget: string | null; message: string | null; status: LeadStatus; assignee_id: string | null }

export default async function Lead({ params }: PageProps<'/team/leads/[id]'>) {
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) notFound()
  const { me, data } = await read('lead.read', async (t, m) => {
    const [lead] = await t<Row_[]>`select id, created_at, name, company, email, phone, company_size, timeline, budget, message, status, assignee_id from team.visible_leads() where id = ${id}`
    if (!lead) notFound()
    const people = await t<{ id: string; name: string; owner: boolean }[]>`select id, name, role = 'owner' as owner from team.directory() where status = 'active' and role in ('owner', 'staff') order by name`
    const canMail = inboxesOn() && (await loadBoxes(t, m)).some((b) => b.can_send && b.status === 'active')
    return { lead, people, canMail }
  })
  const t = teamCopy(me.language)
  const { lead, people, canMail } = data
  const budget = BUDGETS.find((b) => b.value === lead.budget && b.value !== 'prefer-not-to-say')
  const timeline = TIMELINES.find((x) => x.value === lead.timeline)
  const facts = [
    lead.company_size && t('leads.size', { size: lead.company_size }),
    budget && t('leads.budget', { budget: t(`leads.budgets.${budget.labelKey as 'under25k'}`) }),
    timeline && t(`leads.timelines.${timeline.labelKey}`),
  ].filter(Boolean)
  const owner = me.role === 'owner'
  const move = async (status: LeadStatus) => {
    'use server'
    return setLeadStatus({ lead: id, status: status as 'called' })
  }
  return (
    <>
      <Back href="/team/leads">{t('leads.title')}</Back>
      <Title>{lead.company}</Title>
      <Hero art={<Single tone={lead.status === 'new' ? 'warm' : lead.status === 'not_fit' ? 'dim' : 'lit'} height={300} />}>
        {lead.message && <blockquote className="font-heading text-[clamp(24px,2.8vw,38px)] font-semibold leading-tight tracking-tight">“{lead.message}”</blockquote>}
        {facts.length > 0 && <Note>{facts.join('. ')}.</Note>}
        <Note>{t('leads.cameIn', { name: lead.name, when: moment(me.language, lead.created_at, me.timeZone) })}</Note>
        <Row>
          <a href={canMail ? `/team/inbox/new?to=${encodeURIComponent(lead.email)}` : `mailto:${encodeURIComponent(lead.email)}`} className="inline-flex min-h-[52px] items-center rounded-full bg-[#FAFAFA] px-6 font-semibold text-[#0A0A0A]">{t('leads.write')}</a>
          {lead.phone && <a href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`} className="inline-flex min-h-[52px] items-center rounded-full border border-white/20 px-6 font-semibold">{t('leads.call', { phone: lead.phone })}</a>}
          {!owner && <Do action={giveBackLead} input={{ lead: id }} look="quiet" sure={t('leads.giveBackSure')} next="/team/leads">{t('leads.giveBack')}</Do>}
        </Row>
      </Hero>
      <div className="flex flex-col gap-5">
        <Heading>{t('leads.where')}</Heading>
        <Choose key={lead.status} label={t('leads.where')} value={lead.status} action={move} disabled={STATES.filter((s) => s !== lead.status && !canMove(lead.status, s))} options={STATES.map((value) => ({ value, label: t(`leads.state.${value}`) }))} />
        <p className="text-[#A3A3A3]">{t('leads.forward')}</p>
      </div>
      {owner && people.length > 0 && <Card><GiveLead lead={id} people={[...people]} now={lead.assignee_id} /></Card>}
    </>
  )
}
