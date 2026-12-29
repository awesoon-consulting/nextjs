'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { giveMail } from '@/src/lib/team/mail-actions'
import { Button, Row } from './ui'
import { useOp } from './useOp'

export default function GiveMail({ delivery, boxes }: { delivery: string; boxes: { id: string; address: string }[] }) {
  const t = useTranslations('inbox')
  const router = useRouter()
  const { run, busy, error } = useOp()
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 font-semibold">{t('give')}</legend>
      <Row>{boxes.map((b) => <Button key={b.id} look="quiet" disabled={busy} onClick={() => run(() => giveMail({ delivery, mailbox: b.id }), () => router.push('/team/inbox?view=unclaimed'))}>{b.address.split('@')[0]}@</Button>)}</Row>
      <p className="text-[#A3A3A3]">{t('giveNote')}</p>
      {error && <p role="alert" className="text-[#F87171]">{error}</p>}
    </fieldset>
  )
}
