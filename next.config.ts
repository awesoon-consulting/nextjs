import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { solutionRedirects } from './src/data/redirects'
import { AD_ROUTE_SOURCE } from './src/lib/adsense'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const googleTags = {
  script: ['https://www.googletagmanager.com', 'https://www.googleadservices.com', 'https://googleads.g.doubleclick.net', 'https://www.google.com'],
  connect: [
    'https://*.google-analytics.com',
    'https://*.analytics.google.com',
    'https://*.googletagmanager.com',
    'https://www.googleadservices.com',
    'https://googleads.g.doubleclick.net',
    'https://pagead2.googlesyndication.com',
    'https://www.google.com',
    'https://google.com',
    'https://www.google.ca',
  ],
  img: [
    'https://*.google-analytics.com',
    'https://*.googletagmanager.com',
    'https://www.googleadservices.com',
    'https://googleads.g.doubleclick.net',
    'https://pagead2.googlesyndication.com',
    'https://www.google.com',
    'https://google.com',
    'https://www.google.ca',
  ],
  frame: ['https://td.doubleclick.net', 'https://www.googletagmanager.com'],
}

type Csp = Record<string, string[]>

const siteCsp: Csp = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'", ...(process.env.NODE_ENV === 'development' ? ["'unsafe-eval'"] : []), ...googleTags.script],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:', ...googleTags.img],
  'font-src': ["'self'", 'data:'],
  'connect-src': ["'self'", ...googleTags.connect],
  'media-src': ["'self'"],
  'frame-src': ["'self'", ...googleTags.frame],
  'worker-src': ["'self'", 'blob:'],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'none'"],
  'upgrade-insecure-requests': [],
}

// AdSense serves from domains that change, so Google does not support a host list. Any https source is allowed,
// on ad pages only. A nonce policy would be tighter but would stop these pages being cached.
const adCsp: Csp = {
  ...siteCsp,
  'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https:'],
  'style-src': ["'self'", "'unsafe-inline'", 'https:'],
  'img-src': ["'self'", 'data:', 'blob:', 'https:'],
  'font-src': ["'self'", 'data:', 'https:'],
  'connect-src': ["'self'", 'https:'],
  'media-src': ["'self'", 'https:'],
  'frame-src': ["'self'", 'https:'],
}

// The game builds are Expo web exports that compile WebAssembly and load their own fonts.
const gameCsp: Csp = {
  ...siteCsp,
  'script-src': ["'self'", "'unsafe-inline'", "'wasm-unsafe-eval'"],
  'img-src': ["'self'", 'data:', 'blob:'],
  'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
  'connect-src': ["'self'", 'data:', 'blob:'],
  'frame-src': ["'none'"],
  'frame-ancestors': ["'self'"],
}

// The TapBody demo is a standalone page that loads three.js from jsDelivr and its fonts from Google Fonts.
const tapbodyDemoCsp: Csp = {
  ...gameCsp,
  'script-src': ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
  'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
}

const csp = (policy: Csp) =>
  Object.entries(policy)
    .map(([directive, sources]) => [directive, ...sources].join(' '))
    .join('; ')

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    const towerDraftPages = ['privacy', 'support'].flatMap((page) => [
      { source: `/games/tower-draft/${page}`, destination: `/en/games/${page}`, permanent: true },
      { source: `/:locale(en|fr|es)/games/tower-draft/${page}`, destination: `/:locale/games/${page}`, permanent: true },
    ])
    return [...solutionRedirects(), ...towerDraftPages]
  },
  // The Tower Draft web taster is a static Expo export in public/play/tower-draft, served without a locale.
  async rewrites() {
    return [
      { source: '/play/tower-draft', destination: '/play/tower-draft/index.html' },
      { source: '/play/tower-draft/', destination: '/play/tower-draft/index.html' },
      // Browser builds of the five new games live in public/games/<slug>/play, served without a locale.
      {
        source: '/games/:slug(amber-drawers|livery-lanes|chasework|ringline|corbel)/play',
        destination: '/games/:slug/play/index.html',
      },
    ]
  },
  async headers() {
    return [
      {
        // The team area sets its own, stricter headers in src/lib/team/proxy.ts.
        source: '/((?!team$|team/).*)',
        headers: [
          { key: 'Content-Security-Policy', value: csp(siteCsp) },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      {
        source: AD_ROUTE_SOURCE,
        headers: [{ key: 'Content-Security-Policy', value: csp(adCsp) }],
      },
      {
        // The TapBody demo is framed by the TapBody page on this same site.
        source: '/images/tapbody/demo/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: csp(tapbodyDemoCsp) },
        ],
      },
      {
        // The Tower Draft page frames the taster from this same site.
        source: '/play/tower-draft/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: csp(gameCsp) },
        ],
      },
      {
        source: '/play/tower-draft',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: csp(gameCsp) },
        ],
      },
      {
        source: '/games/:slug/play/:path*',
        headers: [{ key: 'Content-Security-Policy', value: csp(gameCsp) }],
      },
      {
        source: '/games/:slug/play',
        headers: [{ key: 'Content-Security-Policy', value: csp(gameCsp) }],
      },
      {
        source: '/games/_shared/canvaskit.wasm',
        headers: [
          { key: 'Content-Type', value: 'application/wasm' },
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/games/:slug/play/_expo/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/play/tower-draft/_expo/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
}

export default withNextIntl(nextConfig)
