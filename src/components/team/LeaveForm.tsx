'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { removePerson } from '@/src/lib/team/people-actions'
import { PickPeople } from './Forms'
import { Button, ButtonLink, Card, Note, Title } from './ui'
import { useOp } from './useOp'

type Someone = { id: string; name: string; owner?: boolean }

export default function LeaveForm({ person, name, inbox, tasks, leads, people }: { person: string; name: string; inbox: boolean; tasks: number; leads: number; people: Someone[] }) {
  const t = useTranslations('leave')
  const first = name.split(' ')[0]
  const { run, busy, error } = useOp()
  const [mail, setMail] = useState<string[]>([])
  const [work, setWork] = useState<string[]>([])
  const [done, setDone] = useState(false)
  const called = (id: string) => people.find((p) => p.id === id)?.name.split(' ')[0] ?? ''
  // Without an inbox or open work the question is not shown, and the first person in the list takes anything that appears later.
  const mailTo = mail[0] ?? (inbox ? undefined : (work[0] ?? people[0]?.id))
  const workTo = work[0] ?? (tasks || leads ? undefined : (mail[0] ?? people[0]?.id))
  if (done)
    return (
      <div className="flex flex-col items-start gap-6">
        <Title>{t('done', { name: first })}</Title>
        <Note>{[inbox && t('gotInbox', { name: called(mailTo!) }), (tasks || leads) && t('gotWork', { name: called(workTo!) })].filter(Boolean).join(' ')}</Note>
        <ButtonLink href="/team/people">{t('back')}</ButtonLink>
      </div>
    )
  return (
    <div className="flex max-w-[860px] flex-col gap-7">
      <Title>{t('title', { name: first })}</Title>
      {inbox && (
        <Card className="flex flex-col gap-5">
          <PickPeople people={people} picked={mail} onPick={setMail} label={t('mail')} />
          <Note>{t('mailNote')}</Note>
        </Card>
      )}
      {(tasks > 0 || leads > 0) && (
        <Card>
          <PickPeople people={people} picked={work} onPick={setWork} label={t('work', { tasks, leads })} />
        </Card>
      )}
      <Note>{t('note', { name: first })}</Note>
      {error && <p role="alert" className="text-lg text-[#F87171]">{error}</p>}
      <Button look="danger" className="self-start" disabled={busy || !mailTo || !workTo} onClick={() => run(() => removePerson({ person, mailTo: mailTo!, workTo: workTo! }), () => setDone(true), false)}>{t('confirm')}</Button>
    </div>
  )
}
