import type { Metadata } from 'next'
import { LegalDocPage, legalMetadata } from '../../_components/LegalDoc'

export function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return legalMetadata(params, 'towerDraftRules')
}

export default async function TowerDraftRulesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return <LegalDocPage locale={locale} kind="towerDraftRules" />
}
