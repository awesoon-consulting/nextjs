'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { dayName, longDay } from '@/src/lib/team/format'
import type { Language } from '@/src/lib/team/env'
import type { Code } from '@/src/lib/team/errors'
import { saveWeek, submitWeek } from '@/src/lib/team/work-actions'
import { Button, Note, Row, Title } from './ui'

export type Line = { project: string; task: string | null; date: string; minutes: number }
export type WorkItem = { project: string; task: string | null; name: string }
type Status = 'draft' | 'submitted' | 'approved' | 'questioned'
type Props = { week: string; days: string[]; works: WorkItem[]; lines: Line[]; version: number; status: Status; question: string | null; to: string; now: string }

const workKey = (w: { project: string; task: string | null }) => `${w.project}/${w.task ?? ''}`
const minutesOf = (text: string) => {
  const hours = Number(text.trim().replace(',', '.') || 0)
  return Number.isFinite(hours) && hours >= 0 && hours <= 24 ? Math.round(hours * 60) : null
}

export default function WeekForm({ week, days, works, lines, version, status, question, to, now }: Props) {
  const t = useTranslations('time')
  const tErrors = useTranslations('errors')
  const language = useLocale() as Language
  const router = useRouter()
  const show = (minutes: number) => new Intl.NumberFormat(language, { maximumFractionDigits: 2, useGrouping: false }).format(minutes / 60)
  const [cells, setCells] = useState<Record<string, string>>(() => Object.fromEntries(lines.map((l) => [`${workKey(l)}/${l.date}`, show(l.minutes)])))
  const [picked, setPicked] = useState(() => (lines[0] ? workKey(lines[0]) : works[0] ? workKey(works[0]) : ''))
  const [weekend, setWeekend] = useState(() => lines.some((l) => l.date >= days[5]))
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'sending'>('idle')
  const [code, setCode] = useState<Code | null>(null)
  const [reopened, setReopened] = useState(false)
  const current = useRef(version)
  const dirty = useRef(new Map<string, Line>())
  const saving = useRef<Promise<boolean> | null>(null)
  const locked = status === 'approved' || (status === 'submitted' && !reopened)

  // One save at a time, always with the last version the server gave us. A failed line stays waiting, so nothing typed is lost.
  const failed = useRef(false)
  const lost = useRef<{ batch: Map<string, Line>; request: string } | null>(null)
  const flush = (): Promise<boolean> => {
    if (saving.current) return saving.current.then(() => flush())
    if (!dirty.current.size) return Promise.resolve(true)
    // A save whose answer got lost goes again exactly as it was, so it can never count twice. Newer edits follow it.
    const repeat = lost.current !== null
    const { batch, request } = lost.current ?? { batch: new Map(dirty.current), request: crypto.randomUUID() }
    lost.current = null
    setState('saving')
    const work = (async () => {
      try {
        const result = await saveWeek({ week, version: current.current, request, lines: [...batch.values()] })
        if (!result.ok) {
          failed.current = true
          if (result.code === 'unavailable') lost.current = { batch, request }
          setCode(result.code)
          setState('idle')
          return false
        }
        failed.current = false
        current.current = result.data.version
        for (const [key, line] of batch) if (dirty.current.get(key) === line) dirty.current.delete(key)
        setCode(null)
        setState('saved')
        return true
      } catch {
        failed.current = true
        lost.current = { batch, request }
        setCode('unavailable')
        setState('idle')
        return false
      }
    })()
    saving.current = work.finally(() => {
      saving.current = null
    })
    return repeat ? saving.current.then((done) => done && flush()) : saving.current
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const leaving = useRef({ flush, sure: '' })
  useEffect(() => {
    leaving.current = { flush, sure: t('leave') }
  })
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current.size) event.preventDefault()
    }
    // Links inside the dashboard do not fire beforeunload.
    const ask = (event: MouseEvent) => {
      if (!failed.current || !dirty.current.size || !(event.target as Element).closest?.('a[href]') || window.confirm(leaving.current.sure)) return
      event.preventDefault()
      event.stopPropagation()
    }
    window.addEventListener('beforeunload', warn)
    document.addEventListener('click', ask, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      document.removeEventListener('click', ask, true)
      clearTimeout(timer.current)
      leaving.current.flush()
    }
  }, [])

  // Hours already on work that has since moved on stay correctable, but no new day can be added to it.
  const old = [...new Map(lines.map((l) => [workKey(l), { project: l.project, task: l.task, name: t('olderWork') }])).values()].filter((l) => !works.some((w) => workKey(w) === workKey(l)))
  const all = [...works, ...old]
  const work = all.find((w) => workKey(w) === picked)
  const isOld = old.some((w) => workKey(w) === picked)
  const [gone, setGone] = useState<string[]>([])
  const wrong = Object.values(cells).some((text) => minutesOf(text) === null)
  const queue = (key: string, line: Line) => {
    dirty.current.set(key, line)
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, 800)
  }
  const type = (date: string, text: string) => {
    if (!work) return
    const key = `${workKey(work)}/${date}`
    setCells((all) => ({ ...all, [key]: text }))
    const minutes = minutesOf(text)
    if (minutes === null) dirty.current.delete(key)
    else if (!isOld || minutes > 0) queue(key, { project: work.project, task: work.task, date, minutes })
    else dirty.current.delete(key)
  }
  // Zero takes an old line away for good, so it waits until they leave the box.
  const leave = (date: string) => {
    if (!work || !isOld) return
    const key = `${workKey(work)}/${date}`
    if (minutesOf(cells[key] ?? '') !== 0 || gone.includes(key)) return
    setGone((list) => [...list, key])
    queue(key, { project: work.project, task: work.task, date, minutes: 0 })
  }
  const total = Object.values(cells).reduce((sum, text) => sum + (minutesOf(text) ?? 0), 0)
  const send = async () => {
    // An old line that was cleared goes now, even if the box was never left.
    for (const l of lines) {
      const key = `${workKey(l)}/${l.date}`
      if (old.some((w) => workKey(w) === workKey(l)) && !gone.includes(key) && minutesOf(cells[key] ?? '') === 0) dirty.current.set(key, { ...l, minutes: 0 })
    }
    clearTimeout(timer.current)
    if (!(await flush())) return
    setState('sending')
    try {
      const result = await submitWeek({ week, version: current.current, request: crypto.randomUUID() })
      if (!result.ok) {
        setCode(result.code)
        setState('idle')
        return
      }
      current.current = result.data.version
      router.refresh()
    } catch {
      setCode('unavailable')
      setState('idle')
    }
  }
  const note = status === 'approved' ? t('approved') : status === 'submitted' && !reopened ? t('waiting', { name: to }) : state === 'saving' ? t('saving') : state === 'saved' ? t('saved') : t('savesItself')
  return (
    <>
      <header className="flex flex-col gap-3">
        <Title>{t('total', { hours: show(total) })}</Title>
        <Note>{t('weekOf', { day: longDay(language, week) })}</Note>
      </header>
      {status === 'questioned' && question && (
        <div className="rounded-[28px] border border-[#E3A84A]/50 bg-[#111827] p-6 sm:p-10">
          <p className="font-semibold text-[#E3A84A]">{t('asked')}</p>
          <p className="mt-2 whitespace-pre-line text-xl leading-relaxed">{question}</p>
        </div>
      )}
      {all.length > 1 && (
        <Row>
          {all.map((w) => (
            <Button key={workKey(w)} look="quiet" className="!whitespace-normal text-left" aria-pressed={workKey(w) === picked} onClick={() => setPicked(workKey(w))}>{w.name}</Button>
          ))}
        </Row>
      )}
      <section aria-label={work?.name} className="flex flex-col gap-4">
        {all.length === 1 && <Note>{work?.name}</Note>}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-4">
          {(weekend ? days : days.slice(0, 5)).map((date) => (
            <label key={date} className="flex flex-col gap-3 text-[17px] text-[#D4D4D4] first-letter:uppercase">
              <span className="first-letter:uppercase">{dayName(language, date)}</span>
              <input
                inputMode="decimal"
                placeholder="0"
                disabled={locked || !work || date > now || state === 'sending' || (isOld && (gone.includes(`${picked}/${date}`) || !lines.some((l) => l.date === date && workKey(l) === picked)))}
                value={(work && cells[`${workKey(work)}/${date}`]) ?? ''}
                onBlur={() => leave(date)}
                onChange={(event) => type(date, event.target.value.replace(/[^0-9.,]/g, '').slice(0, 5))}
                className="h-28 w-full rounded-[28px] border border-white/15 bg-[#111827] text-center font-heading text-[clamp(32px,4vw,52px)] font-semibold text-[#FAFAFA] placeholder:text-[#8B93A3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7D9CCB] disabled:opacity-60 sm:h-40"
              />
            </label>
          ))}
        </div>
        {!weekend && !locked && <button type="button" onClick={() => setWeekend(true)} className="min-h-11 cursor-pointer self-start font-semibold text-[#7D9CCB]">{t('weekend')}</button>}
      </section>
      <Row>
        {!locked && <Button disabled={!total || wrong || state === 'sending'} onClick={send} className="min-h-[60px] px-9 text-lg">{t('sendTo', { name: to })}</Button>}
        {status === 'submitted' && !reopened && <Button look="quiet" onClick={() => setReopened(true)}>{t('fix')}</Button>}
        <span role="status" className="text-lg text-[#D4D4D4]">{note}</span>
      </Row>
      {(wrong || code) && <p role="alert" className="text-lg text-[#F87171]">{wrong ? t('tooMany') : tErrors(code!)}</p>}
      {(code === 'conflict' || code === 'not_found') && <Button look="quiet" className="self-start" onClick={() => location.reload()}>{t('reload')}</Button>}
    </>
  )
}
