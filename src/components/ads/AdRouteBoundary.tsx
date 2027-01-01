'use client'

import { useEffect } from 'react'
import { isConsentGranted } from '@/src/lib/consent'
import { isAdRoute } from '@/src/lib/adsense'

const landedOnAdRoute = typeof window !== 'undefined' && isAdRoute(window.location.pathname)

/** The security policy belongs to the page first loaded, and only ad routes are served one that lets ads run. */
export function documentAllowsAds(): boolean {
  return landedOnAdRoute
}

/**
 * Turns a link between an ad page and any other page into a full page load, so the ad script never follows
 * a visitor onto a page without ads. Visitors who have not allowed marketing keep the fast navigation.
 */
export default function AdRouteBoundary() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return
      if (link.origin !== window.location.origin || isAdRoute(link.pathname) === landedOnAdRoute) return
      if (!isConsentGranted('marketing')) return
      // next/link leaves a click alone once it is prevented, and the link's own onClick still runs.
      event.preventDefault()
      window.location.assign(link.href)
    }
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [])

  return null
}
