import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import SupportGrid from '@/src/components/sections/SupportGrid'
import ClosingBand from '@/src/components/sections/ClosingBand'
import { pageMetadata } from '@/src/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'support' })

  return pageMetadata(locale, '/support', t('title'), t('subtitle'))
}

export default async function SupportPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)

  return (
    <div className="pt-16">
      <SupportGrid />
      <ClosingBand />
    </div>
  )
}
