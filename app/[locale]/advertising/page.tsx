import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import AdHero from '@/src/components/sections/advertising/AdHero'
import AdServices from '@/src/components/sections/advertising/AdServices'
import FormatsDemo from '@/src/components/sections/advertising/FormatsDemo'
import AdReporting from '@/src/components/sections/advertising/AdReporting'
import AdHow from '@/src/components/sections/advertising/AdHow'
import { AdFaq, AdKeep } from '@/src/components/sections/advertising/AdKeepFaq'
import RelatedSpokes from '@/src/components/hubs/RelatedSpokes'
import FounderBand from '@/src/components/sections/FounderBand'
import ClosingBand from '@/src/components/sections/ClosingBand'
import { baseUrl, pageMetadata, provider } from '@/src/lib/seo'


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'advertisingPage.meta' })
  return pageMetadata(locale, '/advertising', t('title'), t('description'))
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'advertisingPage' })
  const tabs = ['campaigns', 'production', 'banner', 'playbooks'] as const
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: t('meta.title'),
    description: t('meta.description'),
    serviceType: t('hero.eyebrow'),
    url: `${baseUrl()}/${locale}/advertising`,
    inLanguage: locale,
    areaServed: ['CA', 'US'],
    provider: provider(),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: t('services.title'),
      itemListElement: tabs.map((k) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: t(`services.tabs.${k}.name`), description: t(`services.tabs.${k}.line`) },
      })),
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <AdHero />
      <AdServices />
      <FormatsDemo />
      <AdReporting />
      <AdHow />
      <AdKeep />
      <AdFaq />
      <RelatedSpokes slugs={['crm-setup', 'system-integration', 'interface-development']} locale={locale} />
      <FounderBand />
      <ClosingBand title={t('closing.title')} text={t('closing.text')} />
    </>
  )
}
