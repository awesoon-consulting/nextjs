import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'

export default function LocaleNotFound() {
  const t = useTranslations('notFound')
  const locale = useLocale()
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-white px-4 pt-24 dark:bg-primary">
      <div className="max-w-lg text-center">
        <p className="mb-4 select-none font-heading text-[8rem] font-bold leading-none text-accent/20 dark:text-white/10" aria-hidden="true">
          404
        </p>
        <h1 className="mb-4 font-heading text-4xl font-bold text-text-primary dark:text-text-inverse sm:text-5xl">{t('title')}</h1>
        <p className="mb-8 text-lg text-text-secondary dark:text-neutral-400">
          {t('headline')} {t('message')}
        </p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <Link href={`/${locale}`} className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 font-semibold text-text-inverse hover:bg-secondary dark:bg-white dark:text-[#0A0A0A] dark:hover:bg-[#E5E5E5]">
            {t('homeCta')}
          </Link>
          <Link href={`/${locale}/contact`} className="inline-flex items-center justify-center rounded-full border-2 border-accent px-6 py-3 font-semibold text-accent hover:bg-white/[0.08] dark:border-white/20 dark:text-white">
            {t('contactCta')}
          </Link>
        </div>
      </div>
    </section>
  )
}
