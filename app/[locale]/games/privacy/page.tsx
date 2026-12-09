import type { Metadata } from 'next'
import { LegalDocPage, legalMetadata } from '../_components/LegalDoc'

export function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return legalMetadata(params, 'privacyPolicy')
}

export default async function GamesPrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return <LegalDocPage locale={locale} kind="privacyPolicy" />
}
