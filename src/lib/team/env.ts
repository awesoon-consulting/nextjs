export const TEAM_TIME_ZONE = 'America/Vancouver'
export const MAIL_DOMAIN = 'awesoontechnologies.com'
export const LANGUAGES = ['en', 'fr', 'es'] as const
export type Language = (typeof LANGUAGES)[number]
export const isLanguage = (value: unknown): value is Language => LANGUAGES.includes(value as Language)

type Name =
  | 'SUPABASE_URL'
  | 'SUPABASE_PUBLISHABLE_KEY'
  | 'SUPABASE_SECRET_KEY'
  | 'TEAM_DATABASE_URL'
  | 'TEAM_WORKER_DATABASE_URL'
  | 'TEAM_TOKEN_SECRET'
  | 'RESEND_API_KEY'
  | 'RESEND_TEAM_KEY'
  | 'RESEND_WEBHOOK_SECRET'

export function need(name: Name) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set`)
  return value
}

/** TEAM_MAIL is off, capture (save everything that arrives and let owners set inboxes up, but show no mail) or on. */
export const inboxesOn = () => process.env.TEAM_MAIL === 'on'
export const mailRuns = () => inboxesOn() || process.env.TEAM_MAIL === 'capture'
