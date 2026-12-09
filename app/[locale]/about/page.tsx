import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import TeamGrid from '@/src/components/sections/TeamGrid'
import ClosingBand from '@/src/components/sections/ClosingBand'
import { siteConfig } from '@/src/config/site'
import { pageMetadata } from '@/src/lib/seo'
import AnimateIn from '@/src/components/ui/AnimateIn'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'about' })

  return pageMetadata(locale, '/about', t('title'), t('description'))
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'about' })

  const values = [0, 1, 2, 3] as const
  const facts: [string, string][] = [
    [t('facts.legalName'), 'Awesoon Technologies Inc.'],
    [t('facts.registration'), t('facts.registrationValue')],
    [t('facts.address'), siteConfig.contact.address],
    [t('facts.serves'), t('facts.servesValue')],
    [t('facts.reply'), t('facts.replyValue')],
    [t('facts.start'), t('facts.startValue')],
    [t('facts.independent'), t('facts.independentValue')],
  ]

  return (
    <>
      <section className="border-b border-neutral-200 bg-white pt-32 pb-20 dark:border-white/10 dark:bg-primary">
        <AnimateIn variant="slide-up" threshold={0.08}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="mb-6 font-heading text-5xl font-bold text-text-primary dark:text-text-inverse sm:text-6xl">
              {t('hero.headline')}
            </h1>
            <p className="mx-auto max-w-2xl text-xl text-text-secondary dark:text-neutral-400">
              {t('hero.subtext')}
            </p>
          </div>
        </AnimateIn>
      </section>

      <section className="py-20 bg-surface">
        <AnimateIn variant="slide-up" threshold={0.08}>
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-heading font-bold text-3xl text-text-primary mb-6">
              {t('mission.title')}
            </h2>
            <p className="text-xl text-text-secondary leading-relaxed">{t('mission.text')}</p>
          </div>
        </AnimateIn>
      </section>

      <section className="py-20 bg-neutral-50 dark:bg-secondary/30" aria-labelledby="values-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimateIn variant="slide-up" threshold={0.08}>
            <h2
              id="values-heading"
              className="font-heading font-bold text-4xl text-text-primary text-center mb-12"
            >
              {t('values.title')}
            </h2>
          </AnimateIn>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {values.map((idx) => (
              <AnimateIn key={idx} variant="slide-up" delay={idx * 80} threshold={0.04}>
                <div className="rounded-2xl border border-neutral-200 bg-surface-elevated p-8 shadow-sm dark:border-white/10 dark:bg-primary dark:shadow-none">
                  <h3 className="font-heading font-semibold text-xl text-text-primary mb-3">
                    {t(`values.items.${idx}.title`)}
                  </h3>
                  <p className="text-text-secondary leading-relaxed">
                    {t(`values.items.${idx}.description`)}
                  </p>
                </div>
              </AnimateIn>
            ))}
          </div>
        </div>
      </section>

      <TeamGrid />

      <section className="py-20 bg-surface" aria-labelledby="facts-heading">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 id="facts-heading" className="font-heading font-bold text-3xl text-text-primary mb-8">
            {t('facts.title')}
          </h2>
          <dl className="divide-y divide-neutral-200 border-y border-neutral-200 dark:divide-white/10 dark:border-white/10">
            {facts.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
                <dt className="text-sm font-semibold text-text-muted dark:text-neutral-400">{k}</dt>
                <dd className="text-base text-text-primary">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ClosingBand />
    </>
  )
}
