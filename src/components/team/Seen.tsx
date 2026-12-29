'use client'

import { useEffect } from 'react'
import { markTaskSeen } from '@/src/lib/team/work-actions'

/** Opening the thread stops the "someone wrote to you" email. It runs in the browser, so a prefetch does not count as reading. */
export default function Seen({ task, last }: { task: string; last?: string }) {
  useEffect(() => {
    if (last) markTaskSeen({ task }).catch(() => {})
  }, [task, last])
  return null
}
