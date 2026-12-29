'use client'

import { useTranslations } from 'next-intl'
import type { Role } from '@/src/lib/team/can'
import { Pillars, type ToneName } from './Art'

const CARDS: { role: Role; count: number; tone: ToneName }[] = [
  { role: 'staff', count: 3, tone: 'lit' },
  { role: 'subcontractor', count: 2, tone: 'deep' },
  { role: 'owner', count: 1, tone: 'white' },
]

export default function RoleCards({ role, onPick }: { role: Role; onPick: (role: Role) => void }) {
  const t = useTranslations()
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-6">
      {CARDS.map((c) => (
        <button key={c.role} type="button" aria-pressed={role === c.role} onClick={() => onPick(c.role)} className="flex min-w-0 cursor-pointer flex-col gap-2.5 rounded-[28px] border-2 border-white/10 bg-[#111827] p-8 text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#7D9CCB] aria-pressed:border-[#7D9CCB] aria-pressed:bg-[#17304F]">
          <Pillars count={c.count} tone={c.tone} height={200} />
          <span className="pt-3 font-heading text-[28px] font-semibold">{t(`role.${c.role}`)}</span>
          <span className="text-[17px] leading-normal text-[#D4D4D4]">{t(`invite.sees.${c.role}`)}</span>
        </button>
      ))}
    </div>
  )
}
