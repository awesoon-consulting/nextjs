'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createSharedInbox } from '@/src/lib/team/people-actions'
import AddressBox, { useAddress } from './AddressBox'
import { PickPeople } from './Forms'
import { Button, Card } from './ui'
import { useOp } from './useOp'

export default function NewSharedBox({ people, me }: { people: { id: string; name: string; owner?: boolean }[]; me: string }) {
  const t = useTranslations('settings')
  const router = useRouter()
  const { run, busy, error } = useOp()
  const [address, setAddress] = useState('')
  const [reader, setReader] = useState([me])
  const state = useAddress(address, true)
  return (
    <>
      <Card><AddressBox big address={address} onChange={setAddress} state={state} /></Card>
      <PickPeople people={people} picked={reader} onPick={setReader} label={t('firstReader')} />
      {error && <p role="alert" className="text-lg text-[#F87171]">{error}</p>}
      <Button className="self-start" disabled={busy || state !== 'free' || !reader[0]} onClick={() => run(() => createSharedInbox({ address, reader: reader[0] }), () => router.push('/team/settings/shared'))}>{t('make')}</Button>
    </>
  )
}
