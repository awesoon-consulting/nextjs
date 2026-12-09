import * as en from './docs'
import * as fr from './docs.fr'
import * as es from './docs.es'

export type GamesLegalKind = 'privacyPolicy' | 'gamesTerms' | 'towerDraftRules'

const sets = { en, fr, es }

export function gamesLegal(locale: string) {
  return sets[locale as keyof typeof sets] ?? en
}
