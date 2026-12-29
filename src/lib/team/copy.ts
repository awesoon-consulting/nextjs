import { createTranslator } from 'next-intl'
import en from '@/messages/team/en.json'
import es from '@/messages/team/es.json'
import fr from '@/messages/team/fr.json'
import { TEAM_TIME_ZONE, type Language } from './env'

export type TeamMessages = typeof en
const MESSAGES: Record<Language, TeamMessages> = { en, fr, es }

export const teamMessages = (language: Language) => MESSAGES[language]

export function teamCopy(language: Language, timeZone = TEAM_TIME_ZONE) {
  return createTranslator({ locale: language, messages: MESSAGES[language], timeZone })
}
export type TeamCopy = ReturnType<typeof teamCopy>
