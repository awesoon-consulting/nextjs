import type { Metadata } from 'next'
import { SiteLegalPage, siteLegalMetadata } from '../privacy/_legal/SiteLegalPage'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return siteLegalMetadata(locale, 'cookies')
}

export default async function CookiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return <SiteLegalPage locale={locale} kind="cookies" />
}
