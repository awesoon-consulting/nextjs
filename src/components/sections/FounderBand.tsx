import { useTranslations } from 'next-intl'

export default function FounderBand() {
  const t = useTranslations('founder')
  return (
    <section className="w-full bg-white py-24 dark:bg-primary" aria-labelledby="founder-principle">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6">
        <div>
          <p className="text-sm font-semibold text-text-muted dark:text-neutral-400">{t('principleLabel')}</p>
          <h2 id="founder-principle" className="mt-2 font-heading text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:whitespace-nowrap dark:text-white">{t('principle')}</h2>
          <p className="mt-4 text-base leading-relaxed text-text-secondary dark:text-neutral-300">{t('bio')}</p>
        </div>
      </div>
    </section>
  )
}
