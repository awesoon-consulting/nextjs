export const TEAM_HOSTS = ['team.awesoontechnologies.com', 'awesoon-team.vercel.app', 'team.localhost'] as const
export const DEFAULT_TEAM_HOST = 'awesoon-team.vercel.app'

export function hostName(host: string | null | undefined) {
  return (host ?? '').toLowerCase().replace(/:\d+$/, '')
}

export function isTeamHost(host: string | null | undefined) {
  return (TEAM_HOSTS as readonly string[]).includes(hostName(host))
}

export function isTeamPath(pathname: string) {
  return pathname === '/team' || pathname.startsWith('/team/')
}

export type TeamRoute =
  | { kind: 'site' }
  | { kind: 'pass' }
  | { kind: 'serve' }
  | { kind: 'missing' }
  | { kind: 'redirect'; host: string | null; pathname: string }

type RouteInput = { host: string | null; pathname: string; enabled: boolean; inPlace: boolean; teamHost: string }

// inPlace: previews and local runs have one host, so the team area is served there instead of redirecting.
export function teamRoute({ host, pathname, enabled, inPlace, teamHost }: RouteInput): TeamRoute {
  if (isTeamHost(host)) {
    if (pathname.startsWith('/_next/') || pathname.startsWith('/images/team/') || pathname === '/favicon.ico') return { kind: 'pass' }
    if (!enabled) return { kind: 'missing' }
    if (pathname === '/') return { kind: 'redirect', host: null, pathname: '/team' }
    return isTeamPath(pathname) ? { kind: 'serve' } : { kind: 'missing' }
  }
  if (!isTeamPath(pathname)) return { kind: 'site' }
  if (!enabled) return { kind: 'missing' }
  return inPlace ? { kind: 'serve' } : { kind: 'redirect', host: teamHost, pathname }
}

export function teamCsp(nonce: string, storageOrigin: string | null, dev = false) {
  const storage = storageOrigin ? ` ${storageOrigin}` : ''
  return [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${storage}`,
    "font-src 'self'",
    `connect-src 'self'${storage}`,
    "frame-src 'self'",
    "manifest-src 'self'",
    "form-action 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
  ].join('; ')
}

export const PRIVATE_HEADERS: Record<string, string> = {
  'Cache-Control': 'private, no-store',
  'CDN-Cache-Control': 'no-store',
  'Vercel-CDN-Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}
