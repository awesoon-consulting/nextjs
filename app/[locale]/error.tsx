'use client'

import { useLocale } from 'next-intl'
import ErrorView from '@/app/_components/ErrorView'
import { errorCopy } from '@/app/_components/errorCopy'

export default function LocaleError({ retry }: { error: unknown; retry: () => void }) {
  const { locale, copy } = errorCopy(useLocale())
  return <ErrorView locale={locale} retry={retry} copy={copy} />
}
