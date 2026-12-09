import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import InsightGrid from '@/src/components/sections/InsightGrid'
import ClosingBand from '@/src/components/sections/ClosingBand'
import { pageMetadata } from '@/src/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'insights' })

  return pageMetadata(locale, '/insights', t('title'), t('subtitle'))
}

export default async function InsightsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)

  return (
    <>
      <div className="pt-16">
        <InsightGrid />
        <ClosingBand />
      </div>
    </>
  )
}
