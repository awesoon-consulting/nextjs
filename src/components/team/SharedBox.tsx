'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { shareInbox } from '@/src/lib/team/people-actions'
import { PickPeople } from './Forms'
import { Card } from './ui'
import { useOp } from './useOp'

export default function SharedBox({ id, address, readers, people }: { id: string; address: string; readers: string[]; people: { id: string; name: string; owner?: boolean }[] }) {
  const t = useTranslations('settings')
  const { run, code, error } = useOp()
  const [now, setNow] = useState(readers)
  return (
    <Card className="flex flex-col gap-6">
      <h2 className="break-all font-heading text-[clamp(32px,4vw,56px)] font-semibold leading-none">{address.split('@')[0]}<span className="text-[#7D9CCB]">@</span></h2>
      <PickPeople
        many
        people={people}
        picked={now}
        label={t('whoAnswers')}
        onPick={(next) => {
          const person = next.find((x) => !now.includes(x)) ?? now.find((x) => !next.includes(x))
          if (!person) return
          run(async () => {
            const result = await shareInbox({ mailbox: id, person, on: next.includes(person) })
            if (result.ok) setNow(next)
            return result
          })
        }}
      />
      {error && <p role="alert" className="text-[#F87171]">{code === 'invalid' ? t('lastReader') : error}</p>}
    </Card>
  )
}
