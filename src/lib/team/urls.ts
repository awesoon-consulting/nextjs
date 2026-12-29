import { DEFAULT_TEAM_HOST } from './headers'

export const SITE_URL = 'https://awesoontechnologies.com'

export function teamOrigin() {
  if (process.env.TEAM_ORIGIN && process.env.VERCEL_ENV !== 'production') return process.env.TEAM_ORIGIN
  return `https://${process.env.TEAM_HOST || DEFAULT_TEAM_HOST}`
}
export const teamUrl = (path: string) => `${teamOrigin()}/team${path}`
