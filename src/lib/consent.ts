/**
 * Consent management helpers.
 * Reads and writes user consent preferences to localStorage.
 * Used by ConsentManager to initialize and update gtag consent mode v2.
 */

export type ConsentCategories = {
  necessary: boolean // always true,  cannot be toggled
  analytics: boolean
  marketing: boolean
}

export const CONSENT_KEY = 'awesoon_consent'

// Raised when marketing covers something new, so older choices are asked again: 2 named Google Ads, 3 adds
// other companies' ads from Google AdSense.
export const CONSENT_VERSION = 3

/**
 * Read consent from localStorage. Returns null if not yet set.
 */
export function getConsent(): ConsentCategories | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(CONSENT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ConsentCategories & { version?: number }
    if (parsed.version !== CONSENT_VERSION) return null
    return { necessary: true, analytics: parsed.analytics === true, marketing: parsed.marketing === true }
  } catch {
    return null
  }
}

/**
 * Write consent to localStorage. Ensures necessary is always true.
 */
export function setConsent(categories: ConsentCategories): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(
    CONSENT_KEY,
    JSON.stringify({ necessary: true, analytics: categories.analytics, marketing: categories.marketing, version: CONSENT_VERSION })
  )
}

/**
 * Returns true if the user has made a consent decision (accept or reject).
 */
export function hasConsent(): boolean {
  return getConsent() !== null
}

/**
 * Clear all consent records (e.g., if user requests data deletion).
 */
export function clearConsent(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(CONSENT_KEY)
}

/**
 * Check if a specific consent category is granted.
 */
export function isConsentGranted(category: keyof ConsentCategories): boolean {
  const consent = getConsent()
  if (!consent) return false
  return consent[category] === true
}
