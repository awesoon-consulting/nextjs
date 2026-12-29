import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { siteConfig } from './src/config/site'
import { teamProxy } from './src/lib/team/proxy'

const intlMiddleware = createMiddleware({
  locales: siteConfig.locales,
  defaultLocale: siteConfig.defaultLocale,
  localePrefix: 'always',
  alternateLinks: false,
})

// Store listings (App Store Marketing/Support URL, Play Console website,
// AdMob's app-ads.txt domain check) point at these exact bare paths. Google's
// and Apple's crawlers for those checks do not follow redirects, so these
// paths must answer 200 at the literal URL on file, never a 307 to /en/...
const STORE_LISTING_PATHS = new Set(
  ['support', 'privacy', 'terms', 'amber-drawers', 'livery-lanes', 'chasework', 'ringline', 'corbel'].map(
    (slug) => `/games/${slug}`
  )
)

export default async function proxy(request: NextRequest) {
  const team = await teamProxy(request)
  if (team) return team

  const { pathname } = request.nextUrl

  // Fast path for the root: emit a permanent 308 redirect that browsers cache
  // indefinitely. next-intl's middleware otherwise returns 307 which iPhone
  // Safari re-checks on every visit, adding 200-400ms per cold navigation.
  if (pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = `/${siteConfig.defaultLocale}`
    const res = NextResponse.redirect(url, 308)
    res.headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    return res
  }

  if (STORE_LISTING_PATHS.has(pathname) || pathname === '/apps') {
    const url = request.nextUrl.clone()
    url.pathname = `/${siteConfig.defaultLocale}${pathname}`
    const response = NextResponse.rewrite(url)
    if (!pathname.startsWith('/api')) {
      response.headers.set('CDN-Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
    }
    return response
  }

  const response = intlMiddleware(request)

  // Enable Vercel CDN caching for all locale pages
  // s-maxage=3600: CDN caches for 1 hour
  // stale-while-revalidate=86400: serve stale for 24h while refreshing in background
  if (!pathname.startsWith('/api')) {
    response.headers.set(
      'CDN-Cache-Control',
      'public, s-maxage=3600, stale-while-revalidate=86400'
    )
  }

  return response
}

export const config = {
  // A path with a file extension is a file in public/ (PDFs, images, txt) and never gets a locale prefix.
  matcher: [
    '/((?!api|_next|play|videos|images|fonts|capability-statement|games/[a-z-]+/play|games/_shared|.*\\..*).*)',
    '/team/:path*',
    // Everything on the team host, so no public page, demo or API answers there. Keep in step with TEAM_HOSTS.
    { source: '/:path*', has: [{ type: 'host', value: '(team\\.awesoontechnologies\\.com|awesoon-team\\.vercel\\.app|team\\.localhost)' }] },
  ],
}
