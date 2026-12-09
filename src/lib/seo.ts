import type { Metadata } from 'next'
import { siteConfig } from '@/src/config/site'

// The apex host is canonical; www only redirects to it.
export const baseUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.url).replace('://www.', '://')

export const OG_IMAGE = { url: '/images/og-image.png', width: 1200, height: 630 }

export function alternatesFor(locale: string, path: string): Metadata['alternates'] {
  return {
    canonical: `${baseUrl()}/${locale}${path}`,
    languages: { ...Object.fromEntries(siteConfig.locales.map((l) => [l, `${baseUrl()}/${l}${path}`])), 'x-default': `${baseUrl()}/en${path}` },
  }
}

interface PageMetaOptions {
  type?: 'website' | 'article'
  index?: boolean
  images?: { url: string; width?: number; height?: number; alt?: string }[]
  publishedTime?: string
  modifiedTime?: string
}

export function pageMetadata(locale: string, path: string, title: string, description: string, opts: PageMetaOptions = {}): Metadata {
  const images = opts.images ?? [{ ...OG_IMAGE, alt: title }]
  return {
    title,
    description,
    alternates: alternatesFor(locale, path),
    ...(opts.index === false ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      description,
      type: opts.type ?? 'website',
      url: `${baseUrl()}/${locale}${path}`,
      siteName: siteConfig.name,
      locale,
      images,
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
      ...(opts.modifiedTime ? { modifiedTime: opts.modifiedTime } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, images: images.map((i) => i.url) },
  }
}

export function breadcrumbLd(locale: string, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${baseUrl()}/${locale}${it.path}` })),
  }
}

export const ORG_NAME = 'Awesoon Technologies Inc.'

export const provider = () => ({
  '@type': 'Organization',
  '@id': `${baseUrl()}/#organization`,
  name: ORG_NAME,
  url: baseUrl(),
  founder: { '@type': 'Person', name: 'Ray Rasouli' },
})

export const organizationLd = () => ({
  ...provider(),
  alternateName: siteConfig.name,
  email: siteConfig.contact.email,
  logo: `${baseUrl()}/icon.png`,
  address: { '@type': 'PostalAddress', streetAddress: siteConfig.contact.address.split(',')[0], addressLocality: 'Vancouver', addressRegion: 'BC', addressCountry: 'CA' },
  areaServed: ['CA', 'US', 'GB', 'AU'].map((c) => ({ '@type': 'Country', name: c })),
  sameAs: [siteConfig.social.linkedin],
})

export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') }
}
