'use client'

import { useTranslations } from 'next-intl'
import { useRouter, unstable_rethrow } from 'next/navigation'
import { useState, useTransition } from 'react'
import type { Code, Result } from '@/src/lib/team/errors'

/** Runs one change, shows why it failed in plain words, and refreshes the page when it worked. */
export function useOp() {
  const t = useTranslations('errors')
  const router = useRouter()
  const [busy, start] = useTransition()
  const [code, setCode] = useState<Code | null>(null)
  const run = <T,>(work: () => Promise<Result<T>>, done?: (data: T) => void, refresh = true) => {
    setCode(null)
    start(async () => {
      try {
        const result = await work()
        if (!result.ok) return setCode(result.code)
        done?.(result.data)
        if (refresh) router.refresh()
      } catch (error) {
        unstable_rethrow(error)
        setCode('unavailable')
      }
    })
  }
  return { run, busy, code, error: code ? t(code) : null, clear: () => setCode(null) }
}
