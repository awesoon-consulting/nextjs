import Shell, { type NavItem } from '@/src/components/team/Shell'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { requireMember } from '@/src/lib/team/session'

export const dynamic = 'force-dynamic'

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const me = await requireMember('home.read')
  const t = teamCopy(me.language)
  const mail: NavItem[] = inboxesOn() && me.address ? [{ href: '/team/inbox', label: t('nav.inbox') }] : []
  const work: NavItem = { href: '/team/work', label: t('nav.work'), also: ['/team/projects', '/team/tasks', '/team/leads', '/team/time', '/team/files', '/team/directory'] }
  const nav: NavItem[] =
    me.role === 'subcontractor'
      ? [{ href: '/team', label: t('nav.tasks'), also: ['/team/tasks'] }, ...mail, { href: '/team/time', label: t('nav.hours') }]
      : me.role === 'staff'
        ? [{ href: '/team', label: t('nav.home') }, ...mail, work]
        : [{ href: '/team', label: t('nav.home') }, ...mail, work, { href: '/team/people', label: t('nav.people') }]
  return (
    <Shell nav={nav} label={t('nav.label')} skip={t('nav.skip')} person={{ name: me.name, role: me.role, roleLabel: t(`role.${me.role}`), href: me.role === 'owner' ? '/team/settings' : '/team/me' }}>
      {children}
    </Shell>
  )
}
