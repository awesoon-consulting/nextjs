import type { MetadataRoute } from 'next'
import { getCostIndex } from './cost'
import { getCalendar } from './calendar'

// Only pages that are indexable today. Region and integration pages are near copies of each other and stay out.
export async function costPlatformSitemap(baseUrl: string, locales: readonly string[]): Promise<MetadataRoute.Sitemap> {
  const [groups, cal] = await Promise.all([getCostIndex(), getCalendar()])
  const paths: string[] = []
  if ((groups ?? []).some((g) => g.regions.some((r) => r.indexable))) paths.push('/cost')
  if (cal && cal.recent.length + cal.upcoming.length > 0) paths.push('/api-calendar')
  return locales.flatMap((locale) =>
    paths.map((path) => ({
      url: `${baseUrl}/${locale}${path}`,
      changeFrequency: path === '/api-calendar' ? ('daily' as const) : ('monthly' as const),
      priority: 0.6,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${baseUrl}/${l}${path}`])) },
    })),
  )
}
