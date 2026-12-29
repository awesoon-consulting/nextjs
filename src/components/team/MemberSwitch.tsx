'use client'

import { useState } from 'react'
import { setProjectMember } from '@/src/lib/team/people-actions'
import Switch from './Switch'
import { Face } from './ui'
import { useOp } from './useOp'

export default function MemberSwitch({ project, person, label, on, face = true }: { project: string; person: string; label: string; on: boolean; face?: boolean }) {
  const { run, busy, error } = useOp()
  const [is, setIs] = useState(on)
  return (
    <div className="flex flex-wrap items-center gap-5 border-b border-white/[0.08] py-5 last:border-0">
      {face && <Face name={label} size={56} />}
      <span className="min-w-0 flex-1 text-xl font-semibold">{label}</span>
      <Switch on={is} label={label} disabled={busy} onChange={(next) => run(async () => {
        const result = await setProjectMember({ project, person, on: next })
        if (result.ok) setIs(next)
        return result
      })} />
      {error && <p role="alert" className="basis-full text-[#F87171]">{error}</p>}
    </div>
  )
}
