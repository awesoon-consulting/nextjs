'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { Role } from '@/src/lib/team/can'
import { setRole } from '@/src/lib/team/people-actions'
import RoleCards from './RoleCards'
import { Button } from './ui'
import { useOp } from './useOp'

export default function RolePicker({ person, role }: { person: string; role: Role }) {
  const t = useTranslations()
  const router = useRouter()
  const { run, busy, error } = useOp()
  const [picked, setPicked] = useState(role)
  return (
    <>
      <RoleCards role={picked} onPick={setPicked} />
      {picked !== role && <p className="max-w-[60ch] text-lg leading-relaxed text-[#D4D4D4]">{t(`people.become.${picked}`)}</p>}
      {error && <p role="alert" className="text-lg text-[#F87171]">{error}</p>}
      <Button className="self-start" disabled={busy || picked === role} onClick={() => run(() => setRole({ person, role: picked }), () => router.push(`/team/people/person/${person}`))}>{t('people.saveRole')}</Button>
    </>
  )
}
