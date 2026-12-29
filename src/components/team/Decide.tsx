'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { decideWeek } from '@/src/lib/team/work-actions'
import { Button, Row } from './ui'
import { useOp } from './useOp'

export default function Decide({ sheet, version, canAsk }: { sheet: string; version: number; canAsk: boolean }) {
  const t = useTranslations('time')
  const { run, busy, error } = useOp()
  const [asking, setAsking] = useState(false)
  const [question, setQuestion] = useState('')
  return (
    <div className="flex flex-col gap-3">
      {asking && (
        <textarea autoFocus aria-label={t('ask')} placeholder={t('askHint')} maxLength={1000} value={question} onChange={(event) => setQuestion(event.target.value)} className="min-h-28 rounded-[20px] border border-white/20 bg-[#0D1320] p-5 text-lg placeholder:text-[#8B93A3] focus-visible:outline-2 focus-visible:outline-[#7D9CCB]" />
      )}
      <Row>
        {!asking && <Button disabled={busy} onClick={() => run(() => decideWeek({ sheet, version, approve: true }))}>{t('approve')}</Button>}
        {canAsk && <Button look={asking ? 'primary' : 'quiet'} disabled={busy || (asking && !question.trim())} onClick={() => (asking ? run(() => decideWeek({ sheet, version, approve: false, question }), () => setAsking(false)) : setAsking(true))}>
          {asking ? t('sendQuestion') : t('ask')}
        </Button>}
        {asking && <Button look="quiet" onClick={() => setAsking(false)}>{t('back')}</Button>}
      </Row>
      {error && <p role="alert" className="text-[#F87171]">{error}</p>}
    </div>
  )
}
