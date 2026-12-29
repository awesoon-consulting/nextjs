'use client'

import { useState } from 'react'
import { setStep } from '@/src/lib/team/work-actions'
import { useOp } from './useOp'

type Step = { id: string; title: string; note: string | null; done: boolean }

export default function StepList({ steps, locked, label }: { steps: Step[]; locked: boolean; label: string }) {
  const { run, busy, error } = useOp()
  const [done, setDone] = useState(() => new Set(steps.filter((s) => s.done).map((s) => s.id)))
  const mark = (id: string, on: boolean) =>
    setDone((before) => {
      const next = new Set(before)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  return (
    <section aria-label={label} className="rounded-[28px] border border-white/[0.08] bg-[#111827] px-6 py-4 sm:px-10">
      {steps.map((s) => (
        <label key={s.id} className="flex cursor-pointer items-center gap-5 border-b border-white/[0.08] py-6 last:border-0">
          <input
            type="checkbox"
            className="size-8 shrink-0 accent-[#7D9CCB]"
            style={{ colorScheme: 'dark' }}
            checked={done.has(s.id)}
            disabled={locked || busy}
            onChange={(event) => {
              const on = event.target.checked
              mark(s.id, on)
              run(async () => {
                const result = await setStep({ step: s.id, done: on })
                if (!result.ok) mark(s.id, !on)
                return result
              })
            }}
          />
          <span className="flex flex-col gap-1">
            <span className="text-[21px] font-semibold">{s.title}</span>
            {s.note && <span className="text-[#A3A3A3]">{s.note}</span>}
          </span>
        </label>
      ))}
      {error && <p role="alert" className="py-4 text-[#F87171]">{error}</p>}
    </section>
  )
}
