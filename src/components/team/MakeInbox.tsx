'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { createInbox } from '@/src/lib/team/people-actions'
import AddressBox, { cleanAddress, useAddress } from './AddressBox'
import { Button } from './ui'
import { useOp } from './useOp'

export default function MakeInbox({ person, name }: { person: string; name: string }) {
  const t = useTranslations('people')
  const { run, busy, error } = useOp()
  const [open, setOpen] = useState(false)
  const [address, setAddress] = useState(() => cleanAddress(name.split(' ')[0]))
  if (!open) return <Button look="quiet" className="mt-auto" onClick={() => setOpen(true)}>{t('makeInbox')}</Button>
  return <Make {...{ person, address, setAddress, busy, error }} onMake={() => run(() => createInbox({ person, address }))} label={t('makeIt')} />
}

function Make({ address, setAddress, busy, error, onMake, label }: { address: string; setAddress: (a: string) => void; busy: boolean; error: string | null; onMake: () => void; label: string }) {
  const state = useAddress(address)
  return (
    <div className="flex flex-col items-start gap-4">
      <AddressBox address={address} onChange={setAddress} state={state} />
      {error && <p role="alert" className="text-[#F87171]">{error}</p>}
      <Button disabled={busy || state !== 'free'} onClick={onMake}>{label}</Button>
    </div>
  )
}
