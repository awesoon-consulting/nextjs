'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { assignLead } from '@/src/lib/team/work-actions'
import { PickPeople } from './Forms'
import { useOp } from './useOp'

export default function GiveLead({ lead, people, now }: { lead: number; people: { id: string; name: string; owner?: boolean }[]; now: string | null }) {
  const t = useTranslations('leads')
  const { run, error } = useOp()
  const [picked, setPicked] = useState(now)
  return (
    <div className="flex flex-col gap-3">
      <PickPeople
        people={people}
        picked={picked ? [picked] : []}
        label={t('who')}
        onPick={([person]) => {
          if (!person) return
          run(async () => {
            const result = await assignLead({ lead, person })
            if (result.ok) setPicked(person)
            return result
          })
        }}
      />
      {error && <p role="alert" className="text-[#F87171]">{error}</p>}
    </div>
  )
}
