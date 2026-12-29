'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import type { Mail } from '@/src/lib/team/mail-read'
import { markMailSeen, showDesign } from '@/src/lib/team/mail-actions'
import { Button, Face } from './ui'
import { useOp } from './useOp'

const STATES = { queued: '', sending: '', sent: 'good', delivered: 'good', bounced: 'bad', complained: 'bad', failed: 'bad', unknown: 'warn', cancelled: 'warn' } as const
const COLOR = { '': 'text-[#A3A3A3]', good: 'text-[#4ADE80]', bad: 'text-[#F87171]', warn: 'text-[#E3A84A]' }

function Words({ text }: { text: string }) {
  return <p className="max-w-[65ch] whitespace-pre-wrap break-words text-[17px] leading-[1.7] text-[#D4D4D4]">{text.split(/(https?:\/\/[^\s<>()"]+)/).map((part, i) => (i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-[#7D9CCB] underline underline-offset-4">{part}</a> : part))}</p>
}

/** No scripts, no forms, no way to reach this page. The page's own policy blocks outside addresses too. */
function Design({ html, title }: { html: string; title: string }) {
  return <iframe title={title} sandbox="allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" srcDoc={`<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><base target="_blank"><body style="margin:16px;background:#fff;color:#111;font:16px/1.5 Arial,sans-serif;overflow-wrap:anywhere">${html}</body>`} className="h-[70vh] w-full rounded-2xl border-0 bg-white" />
}

export default function MailView({ mail, when, size }: { mail: Mail; when: string; size: Record<string, string> }) {
  const t = useTranslations('inbox')
  const { run, busy, error } = useOp()
  const [html, setHtml] = useState<string | null>(null)
  const name = mail.from_name || mail.from
  return (
    <article className="flex flex-col gap-5 border-b border-white/[0.08] pb-8 last:border-0 last:pb-0">
      <header className="flex items-start gap-4">
        <Face name={name} size={52} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <strong className="break-words text-lg font-semibold">{name}</strong>
          <span className="text-[15px] [overflow-wrap:anywhere] text-[#A3A3A3]">{mail.from_name && `${mail.from}, `}{t('to', { list: [...mail.to, ...mail.cc].join(', ') || mail.address })}</span>
          <span className="text-[15px] text-[#A3A3A3]">{when}{mail.state && <span className={COLOR[STATES[mail.state as 'sent'] ?? '']}>, {t(`state.${mail.state as 'sent'}`)}</span>}</span>
        </div>
      </header>
      {mail.sender !== 'ok' && <p className="text-[#E3A84A] [overflow-wrap:anywhere]">{t(mail.sender === 'pretends' ? 'pretends' : 'unsure', { address: mail.from })}</p>}
      {html === null ? <Words text={mail.body || t('empty')} /> : <Design html={html} title={mail.subject || name} />}
      {mail.designed && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-white/[0.08] bg-[#0D1320] px-[18px] py-3.5">
          <span className="text-[#D4D4D4]">{html === null ? t('hidden') : t('shown')}</span>
          <Button look="quiet" disabled={busy} onClick={() => (html === null ? run(() => showDesign({ message: mail.id }), (d) => setHtml(d.html), false) : setHtml(null))}>{busy ? t('loading') : html === null ? t('show') : t('plain')}</Button>
          {error && <p role="alert" className="basis-full text-[#F87171]">{error}</p>}
        </div>
      )}
      {mail.files.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {mail.files.map((f) => (
            <li key={f.id} className="max-w-full"><a href={`/team/api/mail/${f.id}`} className="inline-flex min-h-12 max-w-full items-center gap-2.5 rounded-[14px] border border-white/15 px-4 hover:border-white/40"><span className="truncate">{f.name}</span><span className="shrink-0 text-[#A3A3A3]">{size[f.id]}</span></a></li>
          ))}
        </ul>
      )}
    </article>
  )
}

export function MailSeen({ messages }: { messages: string[] }) {
  const { run } = useOp()
  const sent = useRef('')
  useEffect(() => {
    const key = messages.join()
    if (!key || sent.current === key) return
    sent.current = key
    run(() => markMailSeen({ messages }))
  }, [messages, run])
  return null
}
