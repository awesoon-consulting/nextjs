import { MetadataRoute } from 'next'
import { siteConfig } from '@/src/config/site'
import { baseUrl as siteBase } from '@/src/lib/seo'
import { HUB_IDS, HUB_SPOKES, spokePath } from '@/src/data/hub-map'
import { getAllSupportSlugs } from '@/src/data/support'
import { insights } from '@/src/data/insights'
import { getAllGameSlugs } from '@/src/data/games'
import { getAllCaseStudies } from '@/src/data/work'
import { costPlatformSitemap } from '@/src/lib/cost-platform/sitemap'
import { procurementSitemap } from '@/src/lib/procurement/sitemap'
import { getAllTermSlugs } from '@/src/data/glossary'
import { getAllComparisonSlugs } from '@/src/data/compare'
import { TOOL_SITEMAP_PATHS } from '@/src/data/tools'

export const revalidate = 86400

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteBase()
  const locales = siteConfig.locales
  const spokePaths = [...HUB_IDS.flatMap((h) => HUB_SPOKES[h].map(spokePath)), spokePath('maintenance')]
  const supportSlugs = getAllSupportSlugs()
  const gameSlugs = getAllGameSlugs()

  const entries: MetadataRoute.Sitemap = []

  const staticPaths = ['', '/solutions', '/support', '/insights', '/about', '/contact', '/games', '/games/tower-draft', '/design', '/work', '/public-sector', '/advertising', '/glossary', '/compare', '/ownvane', '/tapbody', ...HUB_IDS.map((h) => `/${h}`)]

  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        changeFrequency: path === '' ? 'weekly' : 'monthly',
        priority: path === '' ? 1.0 : 0.8,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${baseUrl}/${l}${path}`])
          ),
        },
      })
    }

    for (const path of [...getAllTermSlugs().map((s) => `/glossary/${s}`), ...getAllComparisonSlugs().map((s) => `/compare/${s}`)]) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${baseUrl}/${l}${path}`])) },
      })
    }

    for (const path of spokePaths) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(locales.map((l) => [l, `${baseUrl}/${l}${path}`])),
        },
      })
    }

    // Support pages
    for (const slug of supportSlugs) {
      entries.push({
        url: `${baseUrl}/${locale}/support/${slug}`,
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${baseUrl}/${l}/support/${slug}`])
          ),
        },
      })
    }

    // Game pages
    for (const slug of gameSlugs) {
      entries.push({
        url: `${baseUrl}/${locale}/games/${slug}`,
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${baseUrl}/${l}/games/${slug}`])
          ),
        },
      })
    }

    // Free tools
    for (const path of TOOL_SITEMAP_PATHS) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        changeFrequency: 'monthly',
        priority: 0.8,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${baseUrl}/${l}${path}`])
          ),
        },
      })
    }

    for (const cs of getAllCaseStudies()) {
      entries.push({
        url: `${baseUrl}/${locale}/work/${cs.slug}`,
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${baseUrl}/${l}/work/${cs.slug}`])
          ),
        },
      })
    }

    for (const post of insights) {
      entries.push({
        url: `${baseUrl}/${locale}/insights/${post.slug}`,
        lastModified: new Date(post.updatedAt),
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${baseUrl}/${l}/insights/${post.slug}`])) },
      })
    }
  }

  entries.push(...(await costPlatformSitemap(baseUrl, locales)))

  entries.push(...(await procurementSitemap(baseUrl)))

  return entries
}
