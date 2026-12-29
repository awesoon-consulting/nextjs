'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { Code, Result } from '@/src/lib/team/errors'
import { dropDraft, dropMailFile, finishMailFile, saveDraft, sendDraft, startMailFile } from '@/src/lib/team/mail-actions'
import type { Draft, FileRow } from '@/src/lib/team/mail-read'
import { addressList } from '@/src/lib/team/addresses'
import { Button, Row } from './ui'

type From = { id: string; address: string }
type Props = { from: From[]; reply?: { message: string; to: string[]; all: string[]; subject: string }; draft: Draft | null; to?: string[]; next: string; onClose?: () => void }

const box = 'w-full rounded-[20px] border border-white/20 bg-[#0D1320] px-5 text-lg text-[#FAFAFA] placeholder:text-[#8B93A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D9CCB]'
const LIMIT = 20971520

export default function Composer({ from, reply, draft, to: first = [], next, onClose }: Props) {
  const t = useTranslations('inbox')
  const tErrors = useTranslations('errors')
  const router = useRouter()
  const [mailbox, setMailbox] = useState(draft?.mailbox && from.some((f) => f.id === draft.mailbox) ? draft.mailbox : from[0].id)
  const [to, setTo] = useState((draft?.to ?? reply?.to ?? first).join(', '))
  const [cc, setCc] = useState((draft?.cc ?? []).join(', '))
  const [more, setMore] = useState(!reply || Boolean(draft?.cc.length))
  const [subject, setSubject] = useState(draft?.subject ?? reply?.subject ?? '')
  const [body, setBody] = useState(draft?.body ?? '')
  const [files, setFiles] = useState<(FileRow & { busy?: boolean; stuck?: boolean })[]>(draft?.files.map((f) => ({ ...f, stuck: f.ready === false })) ?? [])
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'sending'>('idle')
  const [locked, setLocked] = useState(false)
  const [unsure, setUnsure] = useState(false)
  const [code, setCode] = useState<Code | 'address' | 'big' | null>(null)
  const kept = useRef<{ draft: string; version: number | null }>(draft ? { draft: draft.id, version: draft.version } : { draft: '', version: null })
  const lost = useRef<string[]>([])
  const request = useRef<string | null>(null)
  const line = useRef<Promise<unknown>>(Promise.resolve())
  const dirty = useRef(false)
  const failed = useRef(false)
  const values = useRef({ mailbox, to, cc, subject, body })
  useEffect(() => {
    values.current = { mailbox, to, cc, subject, body }
  })
  const bad = (text: string) => addressList(text).find((a) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a))

  // One step at a time, always with the last version the server gave us.
  const inLine = <T,>(work: () => Promise<T>) => {
    const step = line.current.then(work, work)
    line.current = step.catch(() => null)
    return step
  }
  const save = (strict = false) =>
    inLine(async (): Promise<boolean> => {
      const v = values.current
      if (!dirty.current && kept.current.version !== null) return true
      kept.current.draft ||= crypto.randomUUID()
      const id = crypto.randomUUID()
      const good = (text: string) => addressList(text).filter((a) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a))
      dirty.current = false
      setState('saving')
      const result = await saveDraft({ ...kept.current, save: id, lost: lost.current, mailbox: v.mailbox, replyTo: reply?.message ?? draft?.reply_to ?? null, to: good(v.to), cc: good(v.cc), subject: v.subject, body: v.body }).catch((): Result<never> => ({ ok: false, code: 'unavailable' }))
      if (!result.ok) {
        dirty.current = true
        failed.current = true
        if (result.code === 'unavailable') lost.current = [...lost.current, id].slice(-50)
        setState('idle')
        setCode(strict || result.code !== 'invalid' ? result.code : null)
        return false
      }
      kept.current = { ...kept.current, version: result.data.version }
      lost.current = []
      failed.current = false
      setCode(null)
      setState('saved')
      return true
    })
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const touch = () => {
    dirty.current = true
    request.current = null
    clearTimeout(timer.current)
    timer.current = setTimeout(() => save(), 1200)
  }
  const leaving = useRef({ save, sure: '' })
  useEffect(() => {
    leaving.current = { save, sure: t('leave') }
  })
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault()
    }
    // Links inside the dashboard do not fire beforeunload.
    const ask = (event: MouseEvent) => {
      if (!failed.current || !dirty.current || !(event.target as Element).closest?.('a[href]') || window.confirm(leaving.current.sure)) return
      event.preventDefault()
      event.stopPropagation()
    }
    window.addEventListener('beforeunload', warn)
    document.addEventListener('click', ask, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      document.removeEventListener('click', ask, true)
      clearTimeout(timer.current)
      if (dirty.current) leaving.current.save()
    }
  }, [])

  const send = async () => {
    if (bad(to) || bad(cc) || !addressList(to).length) return setCode('address')
    clearTimeout(timer.current)
    setCode(null)
    setLocked(true)
    if (!unsure && !(await save(true))) return setLocked(false)
    setState('sending')
    request.current ??= crypto.randomUUID()
    const result = await inLine(() => sendDraft({ draft: kept.current.draft, version: kept.current.version!, request: request.current! })).catch((): Result<never> => ({ ok: false, code: 'unavailable' }))
    if (!result.ok) {
      // It may have gone out. Until the same request gets an answer the words stay as they are, so a changed copy cannot go out as a second email.
      setUnsure(result.code === 'unavailable')
      setLocked(result.code === 'unavailable')
      setState('idle')
      return setCode(result.code)
    }
    dirty.current = false
    onClose?.()
    router.push(next)
    router.refresh()
  }
  const attach = async (file: File) => {
    if (file.size > LIMIT || files.reduce((n, f) => n + f.bytes, file.size) > LIMIT) return setCode('big')
    if (!(await save(true))) return
    const started = await startMailFile({ draft: kept.current.draft, name: file.name.slice(0, 255), mime: file.type, bytes: file.size }).catch((): Result<never> => ({ ok: false, code: 'unavailable' }))
    if (!started.ok) return setCode(started.code)
    const id = started.data.file
    setFiles((all) => [...all, { id, name: file.name, bytes: file.size, busy: true }])
    const put = await fetch(started.data.url, { method: 'PUT', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'false' } }).catch(() => null)
    const done = put?.ok ? await finishMailFile({ file: id, ticket: started.data.ticket }).catch((): Result<never> => ({ ok: false, code: 'unavailable' })) : ({ ok: false, code: 'unavailable' } as const)
    if (!done.ok) {
      setCode(done.code)
      await dropMailFile({ file: id }).catch(() => null)
      return setFiles((all) => all.filter((f) => f.id !== id))
    }
    setFiles((all) => all.map((f) => (f.id === id ? { ...f, busy: false } : f)))
  }
  const remove = async (id: string) => {
    const result = await dropMailFile({ file: id }).catch((): Result<never> => ({ ok: false, code: 'unavailable' }))
    if (!result.ok) return setCode(result.code)
    setFiles((all) => all.filter((f) => f.id !== id))
  }
  const discard = async () => {
    clearTimeout(timer.current)
    dirty.current = false
    await line.current
    if (kept.current.version !== null || lost.current.length) await dropDraft({ draft: kept.current.draft }).catch(() => null)
    onClose?.()
    router.push(next)
    router.refresh()
  }
  // Someone changed this draft in another tab. Both stay: this one goes on as a new draft.
  const fork = () => {
    kept.current = { draft: '', version: null }
    lost.current = []
    dirty.current = true
    setFiles([])
    save(true)
  }
  const waiting = (locked && !unsure) || state === 'sending' || files.some((f) => f.busy || f.stuck)
  const field = (id: string, label: string, value: string, set: (v: string) => void, more = {}) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">{label}</label>
      <input id={id} value={value} readOnly={locked} onChange={(event) => { set(event.target.value); touch() }} className={`${box} min-h-14`} {...more} />
    </div>
  )
  return (
    <form className="flex flex-col gap-5" onSubmit={(event) => { event.preventDefault(); if (!waiting) send() }}>
      {from.length > 1 && (
        <div className="flex flex-col gap-2">
          <label htmlFor="from" className="font-semibold">{t('from')}</label>
          <select id="from" value={mailbox} disabled={locked} onChange={(event) => { setMailbox(event.target.value); touch() }} className={`${box} min-h-14 appearance-none bg-[url("data:image/svg+xml,%3Csvg_xmlns='http://www.w3.org/2000/svg'_width='14'_height='8'_fill='none'_stroke='%23D4D4D4'_stroke-width='2'%3E%3Cpath_d='M1_1l6_6_6-6'/%3E%3C/svg%3E")] bg-[position:right_20px_center] bg-no-repeat pr-12`}>{from.map((f) => <option key={f.id} value={f.id}>{f.address}</option>)}</select>
        </div>
      )}
      {field('to', t('toLabel'), to, setTo, { inputMode: 'email', autoCapitalize: 'none', spellCheck: false, autoFocus: !reply && !to })}
      {more ? (
        <>
          {field('cc', t('ccLabel'), cc, setCc, { inputMode: 'email', autoCapitalize: 'none', spellCheck: false })}
          {field('subject', t('subject'), subject, setSubject, { maxLength: 500 })}
        </>
      ) : (
        <Row>
          {reply && reply.all.length > 0 && <Button look="quiet" onClick={() => { setCc(reply.all.join(', ')); setMore(true); touch() }}>{t('replyAll')}</Button>}
          <Button look="quiet" onClick={() => setMore(true)}>{t('moreFields')}</Button>
        </Row>
      )}
      <div className="flex flex-col gap-2">
        <label htmlFor="body" className="font-semibold">{t('message')}</label>
        <textarea id="body" value={body} readOnly={locked} autoFocus={Boolean(reply) || Boolean(to)} maxLength={200000} onChange={(event) => { setBody(event.target.value); touch() }} className={`${box} min-h-56 resize-y py-4 leading-relaxed`} />
      </div>
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {files.map((f) => (
            <li key={f.id} className="inline-flex min-h-12 max-w-full items-center gap-2 rounded-[14px] border border-white/15 pl-4">
              <span className="truncate">{f.busy ? t('adding', { name: f.name }) : f.stuck ? <span className="text-[#E3A84A]">{t('halfFile', { name: f.name })}</span> : f.name}</span>
              <button type="button" disabled={f.busy || locked} aria-label={t('removeFile', { name: f.name })} onClick={() => remove(f.id)} className="min-h-11 min-w-11 cursor-pointer text-xl text-[#A3A3A3] hover:text-white">×</button>
            </li>
          ))}
        </ul>
      )}
      {code && <p role="alert" className="text-lg text-[#F87171]">{code === 'address' ? ((bad(to) ?? bad(cc)) ? t('badAddress', { address: bad(to) ?? bad(cc)! }) : t('needAddress')) : code === 'big' ? t('tooBig') : unsure ? t('sendUnsure') : tErrors(code)}</p>}
      {code === 'conflict' && <Button look="quiet" className="self-start" onClick={fork}>{t('fork')}</Button>}
      <Row>
        <Button type="submit" disabled={waiting} className="px-9">{state === 'sending' ? t('sending') : t('send')}</Button>
        <label className="inline-flex min-h-[52px] cursor-pointer items-center rounded-full border border-white/20 px-6 font-semibold hover:border-white/50 has-focus-visible:outline-2 has-focus-visible:outline-[#7D9CCB]">
          {t('attach')}
          <input type="file" className="sr-only" disabled={locked} onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; if (file && file.size > 0) attach(file) }} />
        </label>
        <Button look="quiet" disabled={state === 'sending'} onClick={discard}>{t('discard')}</Button>
        <span role="status" className="text-[#A3A3A3]">{state === 'saving' ? t('saving') : state === 'saved' ? t('saved') : ''}</span>
      </Row>
    </form>
  )
}

export function ReplyBox({ label, ...props }: Omit<Props, 'onClose'> & { label: string }) {
  const [open, setOpen] = useState(Boolean(props.draft))
  if (!open) return <Button onClick={() => setOpen(true)}>{label}</Button>
  return <div className="w-full min-w-0"><Composer {...props} onClose={() => setOpen(false)} /></div>
}
