import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MailRows, MailTabs } from '@/src/components/team/MailList'
import { ButtonLink, Card, Note, Top } from '@/src/components/team/ui'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { loadBoxes, loadList, VIEWS, type View } from '@/src/lib/team/mail-read'
import { read } from '@/src/lib/team/session'

export default async function Inbox({ searchParams }: PageProps<'/team/inbox'>) {
  if (!inboxesOn()) notFound()
  const query = await searchParams
  const one = (key: string) => (typeof query[key] === 'string' ? (query[key] as string) : '')
  const view = (VIEWS as readonly string[]).includes(one('view')) ? (one('view') as View) : null
  const find = one('q').trim().slice(0, 200)
  const before = one('before') && !Number.isNaN(Date.parse(one('before'))) ? new Date(one('before')) : null
  const { me, data } = await read('mail.read', async (t, m) => {
    if (view === 'unclaimed' && m.role !== 'owner') notFound()
    const boxes = await loadBoxes(t, m)
    const box = view || find ? null : (boxes.find((b) => b.id === one('box')) ?? boxes[0])
    return { boxes, box, ...(box || view || find ? await loadList(t, m, box?.id ?? null, view, find, before) : { items: [], more: null }) }
  })
  const t = teamCopy(me.language)
  const { boxes, box, items, more } = data
  const canSend = boxes.some((b) => b.can_send && b.status === 'active')
  const keep = new URLSearchParams({ ...(view ? { view } : box ? { box: box.id } : {}), ...(find ? { q: find } : {}) })
  return (
    <>
      <Top title={t('nav.inbox')} note={find ? t('inbox.found', { find }) : view ? t(`inbox.about.${view}`) : box?.address} action={canSend && <ButtonLink href="/team/inbox/new">+ {t('inbox.write')}</ButtonLink>} />
      <MailTabs t={t} me={me} boxes={boxes} box={box?.id ?? null} view={view} />
      <form role="search" className="max-w-xl"><input type="search" name="q" defaultValue={find} aria-label={t('inbox.search')} placeholder={t('inbox.search')} maxLength={200} className="min-h-14 w-full rounded-full border border-white/20 bg-[#0D1320] px-6 text-lg placeholder:text-[#8B93A3] focus-visible:outline-2 focus-visible:outline-[#7D9CCB]" /></form>
      {items.length === 0 ? <Card><Note>{find ? t('inbox.nothingFound') : t('inbox.nothing')}</Note></Card> : <MailRows t={t} me={me} items={items} showAddress={Boolean(find) || view !== null && boxes.length > 1 || view === 'unclaimed'} />}
      {more && <Link href={`/team/inbox?${keep}&before=${encodeURIComponent(more.toISOString())}`} className="inline-flex min-h-11 items-center self-start font-semibold text-[#7D9CCB]">{t('settings.older')} ›</Link>}
    </>
  )
}
