import Link from 'next/link'
import { MAIL_DOMAIN } from '@/src/lib/team/env'
import type { TeamCopy } from '@/src/lib/team/copy'
import { shortTime } from '@/src/lib/team/format'
import type { Box, Item, View } from '@/src/lib/team/mail-read'
import type { Member } from '@/src/lib/team/session'

export const boxName = (t: TeamCopy, box: Box) => (box.mine ? t('inbox.mine') : box.kind === 'shared' ? t('inbox.shared', { name: box.address.split('@')[0] }) : `${box.address.split('@')[0]}@`)
const pill = 'inline-flex min-h-[52px] items-center gap-2 rounded-full border border-white/20 px-6 font-semibold hover:border-white/50 aria-[current=page]:border-[#7D9CCB] aria-[current=page]:bg-[#17304F]'

export function MailTabs({ t, me, boxes, box, view }: { t: TeamCopy; me: Member; boxes: readonly Box[]; box: string | null; view: View | null }) {
  const views: View[] = ['sent', 'drafts', 'archive', 'spam', ...(me.role === 'owner' ? (['unclaimed'] as const) : [])]
  return (
    <nav aria-label={t('nav.inbox')} className="flex flex-wrap gap-3">
      {boxes.map((b) => (
        <Link key={b.id} href={`/team/inbox?box=${b.id}`} aria-current={!view && box === b.id ? 'page' : undefined} className={pill}>
          {boxName(t, b)}
          {b.unread > 0 && <span className="text-[#7D9CCB]"><span className="sr-only">{t('inbox.new')} </span>{b.unread}</span>}
        </Link>
      ))}
      {views.map((v) => <Link key={v} href={`/team/inbox?view=${v}`} aria-current={view === v ? 'page' : undefined} className={pill}>{t(`inbox.view.${v}`)}</Link>)}
    </nav>
  )
}

export function MailRows({ t, me, items, showAddress, open }: { t: TeamCopy; me: Member; items: Item[]; showAddress: boolean; open?: string }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((m) => (
        <li key={m.id}>
          <Link href={m.href} aria-current={m.id === open ? 'true' : undefined} className="flex flex-col gap-1.5 rounded-2xl border border-white/[0.08] bg-[#111827] px-5 py-[18px] hover:border-white/25 aria-[current=true]:bg-[#17304F]">
            <span className="flex justify-between gap-3">
              <span className="min-w-0 truncate text-base font-semibold">{m.unread && <span className="mr-2 inline-block size-2 rounded-full bg-[#7D9CCB] align-middle"><span className="sr-only">{t('inbox.new')}</span></span>}{m.who || t('inbox.noOne')}</span>
              <time dateTime={m.at.toISOString()} className="shrink-0 text-sm text-[#D4D4D4]">{shortTime(me.language, m.at, me.timeZone)}</time>
            </span>
            <span className={`truncate text-[15px] ${m.unread ? 'font-semibold text-[#FAFAFA]' : 'text-[#D4D4D4]'}`}>{m.subject || t('inbox.noSubject')}</span>
            {(showAddress || m.files) && <span className="truncate text-sm text-[#A3A3A3]">{[showAddress && (m.address.endsWith(`@${MAIL_DOMAIN}`) ? `${m.address.split('@')[0]}@` : t('inbox.hiddenCopy')), m.files && t('inbox.hasFile')].filter(Boolean).join(', ')}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}
