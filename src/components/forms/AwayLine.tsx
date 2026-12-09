'use client'

import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { awayDate } from '@/src/lib/leads/away'

type Away = { away: boolean; until: string | null }

export default function AwayLine({ className = '' }: { className?: string }) {
  const t = useTranslations('contact.away')
  const locale = useLocale()
  const [state, setState] = useState<Away | null>(null)

  useEffect(() => {
    let live = true
    fetch('/api/leads/away')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Away | null) => {
        if (live && data?.away) setState(data)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])

  if (!state) return null
  const text = state.until ? t('withDate', { date: awayDate(state.until, locale) }) : t('noDate')
  return (
    <p role="status" className={`rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-text-primary dark:border-white/15 dark:bg-white/5 ${className}`}>
      {text}
    </p>
  )
}
