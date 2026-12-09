'use client'

import { usePathname } from 'next/navigation'
import ErrorView from '@/app/_components/ErrorView'
import { errorCopy } from '@/app/_components/errorCopy'
import '@/app/globals.css'

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const { locale, copy } = errorCopy(usePathname())
  return (
    <html lang={locale} className="dark" style={{ colorScheme: 'dark' }}>
      <body className="bg-primary font-body text-white antialiased">
        <title>{copy.title}</title>
        <ErrorView locale={locale} retry={retry} copy={copy} />
      </body>
    </html>
  )
}
