'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import type { Result } from '@/src/lib/team/errors'
import { Button, type Look } from './ui'
import { useOp } from './useOp'

/** A button that runs one server action. With `sure`, it asks once more first. */
export function Do<I>({ action, input, children, look, sure, next, done }: { action: (input: I) => Promise<Result<unknown>>; input: I; children: ReactNode; look?: Look; sure?: string; next?: string; done?: string }) {
  const t = useTranslations('common')
  const router = useRouter()
  const { run, busy, error } = useOp()
  const [asking, setAsking] = useState(false)
  const [finished, setFinished] = useState(false)
  const go = () =>
    run(() => action(input), () => {
      setAsking(false)
      setFinished(true)
      if (next) router.push(next)
    })
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      {asking ? (
        <>
          <span className="basis-full text-[#D4D4D4]">{sure}</span>
          <Button look={look} disabled={busy} onClick={go}>{children}</Button>
          <Button look="quiet" disabled={busy} onClick={() => setAsking(false)}>{t('cancel')}</Button>
        </>
      ) : (
        <Button look={look} disabled={busy} onClick={sure ? () => setAsking(true) : go}>{children}</Button>
      )}
      <span role="status" className={error ? 'text-[#F87171]' : 'text-[#4ADE80]'}>{error ?? (finished && done ? done : '')}</span>
    </span>
  )
}

/** One choice out of a few, saved as soon as it is tapped. */
export function Choose<V extends string>({ options, value, action, label, disabled = [] }: { options: { value: V; label: string }[]; value: V; action: (value: V) => Promise<Result<unknown>>; label: string; disabled?: V[] }) {
  const { run, busy, error } = useOp()
  const [picked, setPicked] = useState(value)
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={label} className="flex flex-wrap gap-3">
        {options.map((o) => (
          <Button
            key={o.value}
            look="quiet"
            aria-pressed={picked === o.value}
            disabled={busy || disabled.includes(o.value)}
            onClick={() => {
              const before = picked
              setPicked(o.value)
              run(async () => {
                const result = await action(o.value)
                if (!result.ok) setPicked(before)
                return result
              })
            }}
          >
            {o.label}
          </Button>
        ))}
      </div>
      {error && <p role="alert" className="text-[#F87171]">{error}</p>}
    </div>
  )
}
