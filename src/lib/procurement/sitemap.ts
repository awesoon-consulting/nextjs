import type { MetadataRoute } from 'next'
import { siteConfig } from '@/src/config/site'
import { DATA_PAGES_INDEXED, getIndexablePages } from './data'

// Only pages that pass the quality gates reach the sitemap. Buyer pages stay out until the category mapping is checked by hand.
export async function procurementSitemap(baseUrl: string): Promise<MetadataRoute.Sitemap> {
  const pages = await getIndexablePages()
  if (!pages) return []
  const paths = [
    ...(pages.hub ? ['/procurement'] : []),
    ...(DATA_PAGES_INDEXED ? [...pages.categories.map((p) => `/procurement/${p.country}/${p.category}`), ...pages.digests.map((c) => `/procurement/digest/${c}`)] : []),
  ]
  return siteConfig.locales.flatMap((locale) =>
    paths.map((path) => ({
      url: `${baseUrl}/${locale}${path}`,
      changeFrequency: 'daily' as const,
      priority: path === '/procurement' ? 0.8 : 0.6,
      alternates: { languages: Object.fromEntries(siteConfig.locales.map((l) => [l, `${baseUrl}/${l}${path}`])) },
    })),
  )
}
