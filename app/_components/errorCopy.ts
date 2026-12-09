import en from '@/messages/errors/en.json'
import fr from '@/messages/errors/fr.json'
import es from '@/messages/errors/es.json'
import type { ErrorCopy } from './ErrorView'

const copies: Record<string, ErrorCopy> = { en, fr, es }

export function errorCopy(pathnameOrLocale: string | null) {
  const locale = pathnameOrLocale?.replace(/^\//, '').split('/')[0] ?? ''
  return locale in copies ? { locale, copy: copies[locale] } : { locale: 'en', copy: copies.en }
}
