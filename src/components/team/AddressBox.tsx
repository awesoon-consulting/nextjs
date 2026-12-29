'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { checkAddress } from '@/src/lib/team/people-actions'

const RULE = /^[a-z0-9]([a-z0-9]|[.-](?=[a-z0-9])){1,39}$/
export const cleanAddress = (text: string) => text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, 40)
export type AddressState = 'empty' | 'bad' | 'checking' | 'free' | 'taken' | 'reserved'

/** Asks the server whether the address is free, a moment after typing stops. The database still has the last word. */
export function useAddress(address: string, shared = false): AddressState {
  const [answer, setAnswer] = useState<{ address: string; state: AddressState }>({ address: '', state: 'empty' })
  const local: AddressState | null = !address ? 'empty' : RULE.test(address) ? null : 'bad'
  useEffect(() => {
    if (local) return
    let live = true
    const timer = setTimeout(async () => {
      const result = await checkAddress({ address, shared }).catch(() => null)
      if (live) setAnswer({ address, state: result?.ok ? result.data.state : 'free' })
    }, 350)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [address, local, shared])
  return local ?? (answer.address === address ? answer.state : 'checking')
}

export default function AddressBox({ address, onChange, state, suggest, big }: { address: string; onChange: (address: string) => void; state: AddressState; suggest?: string; big?: boolean }) {
  const t = useTranslations('invite')
  return (
    <div className="flex flex-col gap-5">
      <div className={`flex flex-wrap items-baseline font-heading font-semibold leading-tight tracking-tight ${big ? 'text-[clamp(24px,3.5vw,50px)]' : 'text-xl'}`}>
        <input aria-label={t('addressLabel')} aria-describedby="address-note" autoCapitalize="none" autoComplete="off" spellCheck={false} value={address} onChange={(event) => onChange(cleanAddress(event.target.value))} className="min-h-11 min-w-10 max-w-full border-b-[3px] border-[#7D9CCB] bg-transparent outline-none [field-sizing:content] focus-visible:border-white" />
        <span className="break-all text-[#7D9CCB]">@awesoontechnologies.com</span>
      </div>
      <p id="address-note" role="status" className={`${big ? 'text-xl' : ''} ${state === 'free' ? 'text-[#4ADE80]' : state === 'checking' ? 'text-[#A3A3A3]' : 'text-[#E3A84A]'}`}>
        {state === 'taken' && suggest ? t('takenTry', { address, suggest }) : t(`address.${state}`, { address })}
      </p>
    </div>
  )
}
