import type { Metadata } from 'next'
import { SiteLegalPage, siteLegalMetadata } from './_legal/SiteLegalPage'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return siteLegalMetadata(locale, 'privacy')
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return <SiteLegalPage locale={locale} kind="privacy" />
}
