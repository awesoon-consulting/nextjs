export const ADSENSE_CLIENT = 'ca-pub-5950534406266058'

// Only pages with a full article of our own may carry ads. Everything else stays free of ad code.
export const AD_SECTIONS = ['insights', 'compare', 'work'] as const
export const AD_ROUTE_SOURCE = `/:locale(en|fr|es)/:section(${AD_SECTIONS.join('|')})/:slug`

const AD_ROUTE = new RegExp(`^/(en|fr|es)/(${AD_SECTIONS.join('|')})/[^/]+/?$`)

export function isAdRoute(pathname: string): boolean {
  return AD_ROUTE.test(pathname)
}

// Google requires a certified consent platform to serve personalized ads in the EEA, the UK and Switzerland.
// We run our own consent banner, so visitors there get no ads. Includes EU territories with their own code.
const NO_ADS = new Set(
  (
    'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE ' +
    'IS LI NO GB CH AX GF GP MQ RE YT MF GI GG JE IM'
  ).split(' ')
)

export function adsAllowedIn(country: string | null): boolean {
  return !!country && /^[A-Z]{2}$/.test(country) && !NO_ADS.has(country)
}
