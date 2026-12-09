export const INDUSTRIES = [
  { value: 'manufacturing', labelKey: 'manufacturing' },
  { value: 'distribution', labelKey: 'distribution' },
  { value: 'industrial', labelKey: 'industrial' },
  { value: 'public-sector', labelKey: 'publicSector' },
  { value: 'other', labelKey: 'other' },
] as const

export const COMPANY_SIZES = [
  { value: 'under-10', labelKey: 'micro' },
  { value: '10-50', labelKey: 'small' },
  { value: '51-200', labelKey: 'medium' },
  { value: '201-500', labelKey: 'large' },
  { value: '500+', labelKey: 'enterprise' },
] as const

export const PROBLEMS = [
  { value: 'outgrown', labelKey: 'outgrown' },
  { value: 'spreadsheets', labelKey: 'spreadsheets' },
  { value: 'disconnected', labelKey: 'disconnected' },
  { value: 'manual', labelKey: 'manual' },
  { value: 'no-scalability', labelKey: 'noScalability' },
] as const

export const TIMELINES = [
  { value: 'asap', labelKey: 'asap' },
  { value: '1-3-months', labelKey: 'oneToThree' },
  { value: '3-6-months', labelKey: 'threeToSix' },
  { value: 'exploring', labelKey: 'exploring' },
] as const

export const BUDGETS = [
  { value: 'under-25k', labelKey: 'under25k' },
  { value: '25k-75k', labelKey: '25kTo75k' },
  { value: '75k-150k', labelKey: '75kTo150k' },
  { value: 'over-150k', labelKey: 'over150k' },
  { value: 'prefer-not-to-say', labelKey: 'preferNotToSay' },
] as const

export const LEAD_LOCALES = ['en', 'fr', 'es'] as const
export type LeadLocale = (typeof LEAD_LOCALES)[number]

export const MAX_LENGTH = {
  name: 120,
  company: 160,
  email: 254,
  phone: 40,
  otherProblem: 2000,
  message: 2000,
  tracking: 300,
  briefValue: 600,
} as const

export const HONEYPOT_FIELD = 'website'
