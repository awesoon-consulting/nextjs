'use client'

import { useTranslations } from 'next-intl'
import type { Role } from '@/src/lib/team/can'
import { setEmailChoice } from '@/src/lib/team/work-actions'
import { Choose } from './Actions'
import { Card, Heading } from './ui'

export type Choices = { new_mail: 'now' | 'daily' | 'never'; tasks: boolean; hours: boolean; owner_morning: boolean }

export default function EmailChoices({ now, role, inbox }: { now: Choices; role: Role; inbox: boolean }) {
  const t = useTranslations('choices')
  const owner = role === 'owner'
  const flags = [...(owner ? (['owner_morning'] as const) : []), 'tasks' as const, ...(owner ? [] : (['hours'] as const))]
  const row = (key: string, title: string, note: string, control: React.ReactNode) => (
    <Card key={key} className="flex flex-wrap items-center justify-between gap-5">
      <div className="flex max-w-xl flex-col gap-1.5"><Heading>{title}</Heading><p className="text-[17px] text-[#D4D4D4]">{note}</p></div>
      {control}
    </Card>
  )
  return (
    <div className="flex flex-col gap-5">
      {inbox && row('new_mail', t('mail'), t('mailNote'), (
        <Choose label={t('mail')} value={now.new_mail} action={(value) => setEmailChoice({ name: 'new_mail', value })} options={[{ value: 'now', label: t('hourly') }, { value: 'daily', label: t('daily') }, { value: 'never', label: t('never') }]} />
      ))}
      {flags.map((name) => {
        const kind = name === 'tasks' ? (owner ? 'finished' : role === 'staff' ? 'tasks' : 'tasksOnly') : name === 'hours' ? 'hours' : 'morning'
        return row(name, t(kind), t(`${kind}Note`), (
          <Choose label={t(kind)} value={now[name] ? 'on' : 'off'} action={(value) => setEmailChoice({ name, value: value === 'on' })} options={[{ value: 'on', label: t('on') }, { value: 'off', label: t('off') }]} />
        ))
      })}
    </div>
  )
}
