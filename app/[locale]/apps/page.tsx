import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { appStoreUrl, getLocalizedGames, googlePlayUrl } from '@/src/data/games'
import { siteConfig } from '@/src/config/site'
import { baseUrl as siteBase } from '@/src/lib/seo'

interface AppsPageProps {
  params: Promise<{ locale: string }>
}

export async function generateStaticParams() {
  return siteConfig.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: AppsPageProps): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'games' })
  const baseUrl = siteBase()
  return {
    title: t('title'),
    description: t('subtitle'),
    alternates: { canonical: `${baseUrl}/${locale}/games` },
    robots: { index: false, follow: true },
  }
}

// Runs before the cards paint, so a phone never flashes the other store's button.
// iPadOS reports a Mac user agent; touch support tells them apart.
const detectOs = `(function(){var u=navigator.userAgent,d=document.documentElement;
d.dataset.os=/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?'ios':/Android/.test(u)?'android':'other'})()`

const button =
  'inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-base font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-accent'

export default async function AppsPage({ params }: AppsPageProps) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'games' })
  const games = getLocalizedGames(locale).filter((g) => !g.comingLater && appStoreUrl(g) && googlePlayUrl(g))

  return (
    <section className="min-h-screen bg-surface pt-28 pb-16">
      <script dangerouslySetInnerHTML={{ __html: detectOs }} />
      <style>{`
        [data-os=ios] .store-android, [data-os=android] .store-ios { display: none; }
      `}</style>
      <div className="mx-auto max-w-md px-4">
        <h1 className="font-heading text-3xl font-bold text-text-primary text-center">{t('title')}</h1>
        <p className="mt-2 text-center text-text-secondary">{t('subtitle')}</p>

        <ul className="mt-8 flex flex-col gap-4">
          {games.map((game) => (
            <li
              key={game.slug}
              className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111827]"
            >
              <div className="flex items-center gap-4">
                <Image
                  src={game.icon}
                  alt=""
                  width={72}
                  height={72}
                  className="shrink-0 rounded-2xl"
                  style={{ height: 72, width: 72 }}
                  priority
                />
                <div className="min-w-0">
                  <h2 className="font-heading text-lg font-bold text-text-primary">
                    <Link href={`/${locale}/games/${game.slug}`} className="hover:underline underline-offset-4">
                      {game.name}
                    </Link>
                  </h2>
                  <p className="text-sm text-text-secondary">{game.tagline}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                <a href={appStoreUrl(game)!} className={`store-ios ${button} bg-white text-[#0A0A0A] hover:bg-neutral-200 border border-neutral-300 dark:border-transparent`}>
                  {t('appStoreLive')}
                </a>
                <a href={googlePlayUrl(game)!} className={`store-android ${button} border border-neutral-300 text-text-primary hover:border-neutral-500 dark:border-white/20 dark:hover:border-white/40`}>
                  {t('googlePlayLive')}
                </a>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-center text-sm text-text-muted">
          <Link href={`/${locale}/games`} className="underline underline-offset-4 hover:text-text-primary">
            {t('allGames')}
          </Link>
        </p>
      </div>
    </section>
  )
}
