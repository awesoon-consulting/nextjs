import type { Metadata } from 'next'
import RelatedSpokes from '@/src/components/hubs/RelatedSpokes'
import Image from 'next/image'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getLocalizedGames } from '@/src/data/games'
import { siteConfig } from '@/src/config/site'
import { baseUrl as siteBase } from '@/src/lib/seo'
import Badge from '@/src/components/ui/Badge'
import GameActions from './_components/GameActions'

interface GamesPageProps {
  params: Promise<{ locale: string }>
}

export async function generateStaticParams() {
  return siteConfig.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: GamesPageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'games' })
  const baseUrl = siteBase()

  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: {
      canonical: `${baseUrl}/${locale}/games`,
      languages: Object.fromEntries(
        siteConfig.locales.map((l) => [l, `${baseUrl}/${l}/games`])
      ),
    },
    openGraph: {
      title: t('title'),
      description: t('subtitle'),
      type: 'website',
    },
  }
}

export default async function GamesPage({ params }: GamesPageProps) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'games' })
  const games = getLocalizedGames(locale)

  return (
    <>
      <section className="bg-neutral-50 pt-32 pb-16 dark:bg-secondary/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-heading font-bold text-4xl sm:text-5xl text-text-primary mb-4 leading-tight">
            {t('title')}
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl">{t('subtitle')}</p>
          <p className="text-base text-text-muted max-w-2xl mt-4">{t('intro')}</p>
        </div>
      </section>

      <section className="py-16 bg-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <ul className="grid gap-6 sm:grid-cols-2">
            {games.map((game) => (
              <li key={game.slug}>
                <article className="flex h-full flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#111827]">
                  <div className="flex gap-5">
                    <Image
                      src={game.icon}
                      alt=""
                      width={72}
                      height={72}
                      className="h-18 w-18 shrink-0 rounded-2xl"
                      style={{ height: 72, width: 72 }}
                    />
                    <div className="min-w-0">
                      <h2 className="font-heading font-bold text-xl text-text-primary">
                        <Link
                          href={`/${locale}/games/${game.slug}`}
                          className="underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                        >
                          {game.name}
                        </Link>
                      </h2>
                      <p className="text-sm text-text-secondary mt-1">{game.tagline}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Badge variant="accent" size="sm">
                          {game.category}
                        </Badge>
                        {game.comingLater ? (
                          <span className="text-xs text-text-muted">{t('comingLater')}</span>
                        ) : (
                          <>
                            <span className="text-xs text-text-muted">{game.ageRating}</span>
                            <span className="text-xs text-text-muted">{game.price}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-text-secondary">{game.heroBlurb}</p>
                  <div className="mt-auto">
                    <GameActions game={game} locale={locale} />
                    <p className="mt-4 text-xs text-text-muted">
                      <Link href={`/${locale}/games/privacy`} className="underline underline-offset-4 hover:text-text-primary">{t('privacyLink')}</Link>{' '}
                      <span aria-hidden="true">·</span>{' '}
                      <Link href={`/${locale}/games/terms`} className="underline underline-offset-4 hover:text-text-primary">{t('termsLink')}</Link>{' '}
                      <span aria-hidden="true">·</span>{' '}
                      <Link href={`/${locale}/games/support`} className="underline underline-offset-4 hover:text-text-primary">{t('supportLink')}</Link>
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>

          <p className="mt-10 text-sm text-text-muted">
            {t('privacyNote')}{' '}
            <Link href={`/${locale}/games/privacy`} className="text-[#7D9CCB] underline underline-offset-4 hover:text-[#FAFAFA]">
              {t('privacyLink')}
            </Link>{' '}
            <span aria-hidden="true">·</span>{' '}
            <Link href={`/${locale}/games/terms`} className="text-[#7D9CCB] underline underline-offset-4 hover:text-[#FAFAFA]">
              {t('termsLink')}
            </Link>{' '}
            <span aria-hidden="true">·</span>{' '}
            <Link href={`/${locale}/games/support`} className="text-[#7D9CCB] underline underline-offset-4 hover:text-[#FAFAFA]">
              {t('supportLink')}
            </Link>
          </p>
          <p className="mt-4 text-sm text-text-muted">{t('studioCredit')}</p>
        </div>
      </section>
      <RelatedSpokes slugs={['maintenance']} locale={locale} />
    </>
  )
}
