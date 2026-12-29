import { notFound } from 'next/navigation'
import { Do } from '@/src/components/team/Actions'
import { ReplyBox } from '@/src/components/team/Composer'
import { boxName, MailRows } from '@/src/components/team/MailList'
import MailView, { MailSeen } from '@/src/components/team/MailView'
import { Back, ButtonLink, Card, Note, Row } from '@/src/components/team/ui'
import { replyTo } from '@/src/lib/team/addresses'
import { teamCopy } from '@/src/lib/team/copy'
import { inboxesOn } from '@/src/lib/team/env'
import { fileSize, moment } from '@/src/lib/team/format'
import { blockSender, moveThread } from '@/src/lib/team/mail-actions'
import { loadBoxes, loadDraft, loadList, loadMessages, type View } from '@/src/lib/team/mail-read'
import { read } from '@/src/lib/team/session'

export default async function Thread({ params }: PageProps<'/team/inbox/[thread]'>) {
  if (!inboxesOn()) notFound()
  const { thread } = await params
  const { me, data } = await read('mail.read', async (t, m) => {
    const messages = await loadMessages(t, m, { thread })
    if (!messages.length) notFound()
    const [{ mailbox }] = await t<{ mailbox: string }[]>`select mailbox_id as mailbox from team_mail.thread where id = ${thread}`
    const boxes = await loadBoxes(t, m)
    const folder = messages.findLast((x) => x.folder !== 'sent')?.folder ?? 'sent'
    const view = folder === 'inbox' ? null : (folder as View)
    const list = await loadList(t, m, view ? null : mailbox, view, '', null)
    const draft = await loadDraft(t, m, { replies: messages.map((x) => x.id) })
    const typing = await t<{ first_name: string }[]>`select first_name from team.who_is_replying(${thread}::uuid)`
    return { messages, mailbox, boxes, folder, list, draft, typing }
  })
  const t = teamCopy(me.language)
  const { messages, mailbox, boxes, folder, list, draft, typing } = data
  const here = boxes.find((b) => b.id === mailbox)
  const send = boxes.filter((b) => b.can_send && b.status === 'active')
  // Answer from the inbox it came to. For one that was handed over, answer as yourself.
  const from = [...send.filter((b) => b.id === mailbox), ...send.filter((b) => b.id !== mailbox)].map((b) => ({ id: b.id, address: b.address }))
  const last = messages[messages.length - 1]
  const own = boxes.map((b) => b.address)
  const { to } = replyTo(last, own, false)
  const { cc } = replyTo(last, own, true)
  const subject = /^(re|réf|rép)\s*:/i.test(last.subject) ? last.subject : `Re: ${last.subject}`
  const back = folder === 'inbox' ? `/team/inbox?box=${mailbox}` : `/team/inbox?view=${folder}`
  return (
    <>
      <Back href={back}>{folder === 'inbox' && here ? boxName(t, here) : folder === 'inbox' ? t('nav.inbox') : t(`inbox.view.${folder as View}`)}</Back>
      <div className="flex items-start gap-6">
        <div className="hidden w-[340px] shrink-0 xl:block"><MailRows t={t} me={me} items={list.items} showAddress={false} open={thread} /></div>
        <Card className="flex min-w-0 flex-1 flex-col gap-8">
          <h1 className="break-words font-heading text-[clamp(28px,3vw,36px)] font-semibold leading-tight">{messages[0].subject || t('inbox.noSubject')}</h1>
          {messages.map((m) => <MailView key={m.id} mail={m} when={moment(me.language, m.at, me.timeZone)} size={Object.fromEntries(m.files.map((f) => [f.id, fileSize(me.language, f.bytes)]))} />)}
          <MailSeen messages={messages.filter((m) => !m.seen && m.direction === 'in').map((m) => m.id)} />
          {typing.length > 0 && <Note tone="warn">{t('inbox.typing', { name: new Intl.ListFormat(me.language).format(typing.map((x) => x.first_name)) })}</Note>}
          {here?.status === 'paused' && <Note tone="warn">{t('inbox.pausedNote')}</Note>}
          <Row>
            {from.length > 0 && folder !== 'spam' && <ReplyBox key={last.id} label={t('inbox.reply')} from={from} reply={{ message: last.id, to, all: cc, subject }} draft={draft} next={`/team/inbox/${thread}`} />}
            {folder === 'inbox' && me.role !== 'subcontractor' && <ButtonLink look="quiet" href={`/team/inbox/${thread}/task`}>{t('inbox.makeTask')}</ButtonLink>}
            {folder === 'inbox' && <Do action={moveThread} input={{ thread, folder: 'archive' as const }} look="quiet" next={back}>{t('inbox.archive')}</Do>}
            {(folder === 'archive' || folder === 'spam') && <Do action={moveThread} input={{ thread, folder: 'inbox' as const }} look="quiet" next={`/team/inbox?box=${mailbox}`}>{folder === 'spam' ? t('inbox.notSpam') : t('inbox.moveBack')}</Do>}
            {folder === 'inbox' && <Do action={moveThread} input={{ thread, folder: 'spam' as const }} look="quiet" next={back}>{t('inbox.isSpam')}</Do>}
            {folder !== 'sent' && <Do action={blockSender} input={{ thread }} look="danger" sure={t('inbox.blockSure')} next={back}>{t('inbox.block')}</Do>}
          </Row>
        </Card>
      </div>
    </>
  )
}
