'use client'

import { useEffect } from 'react'
import { useConsent } from '@/src/components/layout/ConsentManager'
import { ADSENSE_CLIENT } from '@/src/lib/adsense'
import { documentAllowsAds } from './AdRouteBoundary'

const SCRIPT_ID = 'adsense-script'

/** Mount only on the page templates listed in AD_SECTIONS. Requests nothing until the visitor allows marketing. */
export default function AdSenseScript() {
  const { consent } = useConsent()
  const granted = consent?.marketing === true

  useEffect(() => {
    if (!granted) {
      // A loaded ad script cannot be unloaded, so withdrawing consent starts the page again without it.
      if (document.getElementById(SCRIPT_ID)) window.location.reload()
      return
    }
    if (!documentAllowsAds() || document.getElementById(SCRIPT_ID)) return

    const controller = new AbortController()
    fetch('/api/ads-region', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { ads: false }))
      .then(({ ads }: { ads: boolean }) => {
        if (!ads || controller.signal.aborted || document.getElementById(SCRIPT_ID)) return
        const script = document.createElement('script')
        script.id = SCRIPT_ID
        script.async = true
        script.crossOrigin = 'anonymous'
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`
        document.head.appendChild(script)
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [granted])

  return null
}
