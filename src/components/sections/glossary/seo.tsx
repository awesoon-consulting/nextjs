import type { Metadata } from 'next'
import { pageMetadata } from '@/src/lib/seo'

export { baseUrl } from '@/src/lib/seo'

export function pageMeta(locale: string, path: string, title: string, description: string, type: 'website' | 'article' = 'website'): Metadata {
  return pageMetadata(locale, path, title, description, { type })
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
