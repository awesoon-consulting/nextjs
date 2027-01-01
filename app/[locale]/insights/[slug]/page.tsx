import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { NAMED_AUTHOR, getInsightBySlug, getAllInsightSlugs } from '@/src/data/insights'
import AdSenseScript from '@/src/components/ads/AdSenseScript'
import { siteConfig } from '@/src/config/site'
import Badge from '@/src/components/ui/Badge'
import ClosingBand from '@/src/components/sections/ClosingBand'
import { baseUrl, jsonLdScript, pageMetadata, provider } from '@/src/lib/seo'
import AnimateIn from '@/src/components/ui/AnimateIn'

interface InsightPageProps {
  params: Promise<{ locale: string; slug: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  const slugs = getAllInsightSlugs()
  return siteConfig.locales.flatMap((locale) =>
    slugs.map((slug) => ({ locale, slug }))
  )
}

export async function generateMetadata({ params }: InsightPageProps): Promise<Metadata> {
  const { locale, slug } = await params
  const post = getInsightBySlug(slug, locale)
  if (!post) return {}
  return pageMetadata(locale, `/insights/${slug}`, post.title, post.excerpt, { type: 'article', publishedTime: post.publishedAt, modifiedTime: post.updatedAt })
}

function withBold(line: string) {
  return line.split(/\*\*(.*?)\*\*/g).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold text-text-primary">
        {part}
      </strong>
    ) : (
      part
    ),
  )
}

export default async function InsightPage({ params }: InsightPageProps) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const post = getInsightBySlug(slug, locale)

  if (!post) notFound()

  const t = await getTranslations({ locale })
  const contentLines = post.content.split('\n')
  const day = (d: string) => new Date(d).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    inLanguage: locale,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    url: `${baseUrl()}/${locale}/insights/${post.slug}`,
    author: post.author === NAMED_AUTHOR ? { '@type': 'Person', name: post.author, worksFor: provider() } : { '@type': 'Organization', name: 'Awesoon Technologies Inc.' },
    publisher: provider(),
    keywords: post.tags.join(', '),
    ...(post.sourceLinks?.length ? { citation: post.sourceLinks.map((s) => s.url) } : {}),
  }

  return (
    <>
      <AdSenseScript />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(articleLd)} />
      <section className="border-b border-neutral-200 bg-white pt-32 pb-16 dark:border-white/10 dark:bg-primary">
        <AnimateIn variant="slide-up" threshold={0.08}>
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href={`/${locale}/insights`}
              className="mb-6 flex items-center gap-1 rounded text-sm text-text-muted transition-colors hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:text-neutral-400 dark:hover:text-text-inverse"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              {t('insightPage.allInsights')}
            </Link>
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="accent" size="sm">
                {t(`insights.categories.${post.category}` as Parameters<typeof t>[0])}
              </Badge>
              <span className="text-sm text-text-muted dark:text-neutral-400">
                {t('common.minRead', { time: post.readingTime })}
              </span>
            </div>
            <h1 className="mb-4 font-heading text-4xl font-bold leading-tight text-text-primary dark:text-text-inverse sm:text-5xl">
              {post.title}
            </h1>
            <p className="mb-6 text-lg text-text-secondary dark:text-neutral-400">{post.excerpt}</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary/20 border border-secondary/30 dark:bg-white/10 dark:border-white/15 dark:text-white flex items-center justify-center">
                <span className="font-heading font-bold text-xs text-secondary dark:text-white">
                  {post.author.split(' ').map((n) => n[0]).join('')}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary dark:text-neutral-300">
                  {post.author}
                </p>
                <p className="text-xs text-text-muted dark:text-neutral-400">
                  {t('insightPage.published')} <time dateTime={post.publishedAt}>{day(post.publishedAt)}</time>
                  {'. '}
                  {t('insights.updated')} <time dateTime={post.updatedAt}>{day(post.updatedAt)}</time>
                </p>
              </div>
            </div>
          </div>
        </AnimateIn>
      </section>

      {/* Article Content */}
      <article className="py-16 bg-surface">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimateIn variant="slide-up" threshold={0.03}>
            <div className="prose prose-lg prose-neutral dark:prose-invert max-w-none">
              {contentLines.map((line, idx) => {
                if (line.startsWith('## ')) {
                  return (
                    <h2 key={idx} className="font-heading font-bold text-2xl text-text-primary mt-10 mb-4">
                      {line.slice(3)}
                    </h2>
                  )
                }
                if (line.startsWith('### ')) {
                  return (
                    <h3 key={idx} className="font-heading font-semibold text-xl text-text-primary mt-8 mb-3">
                      {line.slice(4)}
                    </h3>
                  )
                }
                if (line.startsWith('- ') || line.startsWith('* ')) {
                  return (
                    <li key={idx} className="text-text-secondary leading-relaxed ml-4 list-disc">
                      {withBold(line.slice(2))}
                    </li>
                  )
                }
                if (line.trim() === '') return <br key={idx} />

                return (
                  <p key={idx} className="text-text-secondary leading-relaxed my-4">
                    {withBold(line)}
                  </p>
                )
              })}
            </div>
          </AnimateIn>

          {post.sourceLinks && post.sourceLinks.length > 0 && (
            <div className="mt-12 border-t border-neutral-200 pt-8 dark:border-white/10">
              <h2 className="font-heading text-lg font-semibold text-text-primary">{t('insightPage.sources')}</h2>
              <ul className="mt-3 space-y-2">
                {post.sourceLinks.map((src) => (
                  <li key={src.url}>
                    <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-sm text-text-secondary underline underline-offset-4 hover:text-text-primary">
                      {src.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {post.author === NAMED_AUTHOR && (
            <div className="mt-12 border-t border-neutral-200 pt-8 dark:border-white/10">
              <h2 className="font-heading text-lg font-semibold text-text-primary">{t('insightPage.aboutAuthor')}</h2>
              <p className="mt-3 text-base leading-relaxed text-text-secondary">
                {t('insightPage.authorBio')}{' '}
                <Link href={`/${locale}/about`} className="underline underline-offset-4 hover:text-text-primary">
                  {t('about.title')}
                </Link>
              </p>
            </div>
          )}

          <AnimateIn variant="slide-up" delay={120} threshold={0.03}>
            <div className="mt-12 border-t border-neutral-200 pt-8 dark:border-white/10">
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Badge key={tag} variant="outline" size="sm">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </AnimateIn>
        </div>
      </article>

      <ClosingBand />
    </>
  )
}
