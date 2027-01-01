import { Suspense } from 'react'
import type { Metadata } from 'next'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import CostCalculator from '@/src/components/tools/CostCalculator'
import Method from '@/src/components/tools/Method'
import { computeCost } from '@/src/lib/tools/cost'
import { JsonLd, ToolShell, appLd, faqLd, toolMetadata } from '@/src/components/tools/ToolShell'

const PATH = '/tools/manual-work-cost-calculator'
type Msgs = { tools: { calc: { faq: { q: string; a: string }[] } } }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return toolMetadata(locale, PATH, 'tools.calc.meta')
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'tools.calc' })
  const faq = ((await getMessages({ locale })) as unknown as Msgs).tools.calc.faq
  const sample = computeCost({ country: 'CA', region: 'Ontario', roles: ['orderClerk'], hoursPerWeek: 10, people: 2 })
  const money = (n: number, digits: number) => new Intl.NumberFormat(locale === 'en' ? 'en-CA' : locale === 'fr' ? 'fr-CA' : 'es', { style: 'currency', currency: 'CAD', currencyDisplay: 'narrowSymbol', maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n)
  const values = { region: 'Ontario', hours: sample.yearlyHours.toLocaleString(locale), wage: money(sample.averageHourly, 2), cost: money(sample.yearlyCost, 0) }
  return (
    <>
      <JsonLd data={appLd(locale, PATH, t('meta.title'), t('meta.description'))} />
      <JsonLd data={faqLd(faq)} />
      <ToolShell locale={locale} title={t('title')} text={t('text')} crumb={t('meta.title').split(':')[0]} faqNs="tools.calc" faq={faq} after={<Method locale={locale} tool="calc" values={values} />}>
        <Suspense>
          <CostCalculator />
        </Suspense>
      </ToolShell>
    </>
  )
}
