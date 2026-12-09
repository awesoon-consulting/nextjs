import { getTranslations } from 'next-intl/server'
import { appStoreUrl, googlePlayUrl, storeLinksLive, webPlayPath, type GameData } from '@/src/data/games'

const base =
  'inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-accent'

export default async function GameActions({ game, locale }: { game: GameData; locale: string }) {
  const playPath = webPlayPath(game)
  if (!playPath) return null
  const t = await getTranslations({ locale, namespace: 'games' })

  const stores = [
    { key: 'appStore', href: appStoreUrl(game), isLive: storeLinksLive, label: t('appStoreSoon'), live: t('appStoreLive') },
    // Every game with an Android package is live on Google Play; the App Store waits on review.
    { key: 'googlePlay', href: googlePlayUrl(game), isLive: true, label: t('googlePlaySoon'), live: t('googlePlayLive') },
  ]

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={playPath}
        className={`${base} bg-white text-[#0A0A0A] hover:bg-neutral-200`}
      >
        {t('playInBrowser')}
      </a>
      {stores.map((s) =>
        s.isLive && s.href ? (
          <a
            key={s.key}
            href={s.href}
            className={`${base} border border-neutral-300 text-text-primary hover:border-neutral-500 dark:border-white/20 dark:hover:border-white/40`}
          >
            {s.live}
          </a>
        ) : (
          <span
            key={s.key}
            aria-disabled="true"
            className={`${base} cursor-default border border-neutral-300 text-text-muted dark:border-white/10`}
          >
            {s.label}
          </span>
        )
      )}
    </div>
  )
}
