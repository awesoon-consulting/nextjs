'use client'

import { useTranslations } from 'next-intl'
import { Button, Note, Title } from '@/src/components/team/ui'

export default function TeamError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('broken')
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center gap-6 p-6">
      <Title small>{t('title')}</Title>
      <Note>{t('body')}</Note>
      <Button onClick={reset}>{t('button')}</Button>
    </div>
  )
}
