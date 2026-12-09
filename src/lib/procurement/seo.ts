import type { Metadata } from 'next'
import { baseUrl, pageMetadata, provider } from '@/src/lib/seo'
import type { Source } from './data'

export { baseUrl }

export function pageMeta(locale: string, path: string, title: string, description: string, indexable: boolean): Metadata {
  return pageMetadata(locale, path, title, description, { index: indexable })
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${baseUrl()}${it.path}` })),
  }
}

export function datasetLd(opts: { name: string; description: string; path: string; sources: Source[]; countries: string[] }) {
  const updated = opts.sources.map((s) => s.updated).filter(Boolean).sort().pop()
  return {
    '@type': 'Dataset',
    name: opts.name,
    description: opts.description,
    url: `${baseUrl()}${opts.path}`,
    isAccessibleForFree: true,
    creator: provider(),
    license: opts.sources[0]?.licenceUrl,
    isBasedOn: opts.sources.map((s) => ({ '@type': 'Dataset', name: s.name, url: s.url, license: s.licenceUrl, creditText: s.attribution })),
    spatialCoverage: opts.countries.map((c) => ({ '@type': 'Country', name: c })),
    ...(updated ? { dateModified: updated } : {}),
  }
}

export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes })
