'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useTranslations, useLocale } from 'next-intl'
import { hasConsent, setConsent } from '@/src/lib/consent'
import Button from '@/src/components/ui/Button'

interface CookieBannerProps {
  onManage: () => void
}

export default function CookieBanner({ onManage }: CookieBannerProps) {
  const t = useTranslations('cookie')
  const locale = useLocale()
  const [isVisible, setIsVisible] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setIsVisible(!hasConsent())
    })

    return () => window.cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const el = barRef.current
    if (!isVisible || !el) return
    const apply = () => {
      document.body.style.paddingBottom = `${el.offsetHeight}px`
    }
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(el)
    return () => {
      ro.disconnect()
      document.body.style.paddingBottom = ''
    }
  }, [isVisible])

  function acceptAll() {
    setConsent({ necessary: true, analytics: true, marketing: true })
    setIsVisible(false)
    // Notify ConsentManager to update gtag
    window.dispatchEvent(new Event('consent-updated'))
  }

  function rejectAll() {
    setConsent({ necessary: true, analytics: false, marketing: false })
    setIsVisible(false)
    window.dispatchEvent(new Event('consent-updated'))
  }

  if (!isVisible) return null

  return (
    <div
      ref={barRef}
      role="dialog"
      aria-label={t('banner.ariaLabel')}
      aria-live="polite"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-neutral-200 bg-white px-4 py-3 shadow-[0_-8px_30px_rgba(10,10,10,0.12)] dark:border-white/10 dark:bg-primary"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <p className="min-w-0 flex-1 text-sm leading-snug text-text-secondary dark:text-neutral-400">
          <span className="font-semibold text-text-primary dark:text-text-inverse">{t('banner.title')}</span>{' '}
          <span className="line-clamp-2 sm:line-clamp-none">
            {t('banner.description')}{' '}
            <Link
              href={`/${locale}/cookies`}
              className="text-accent dark:text-[#7D9CCB] underline hover:text-[#FAFAFA] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
            >
              {t('banner.learnMore')}
            </Link>
          </span>
        </p>
        <div className="flex flex-shrink-0 items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onManage}
            className="text-text-secondary hover:text-text-primary underline-offset-4 hover:underline dark:text-neutral-300 dark:hover:text-[#FAFAFA]"
          >
            {t('banner.manage')}
          </Button>
          <Button variant="outline" size="sm" onClick={rejectAll}>
            {t('banner.rejectAll')}
          </Button>
          <Button variant="primary" size="sm" onClick={acceptAll}>
            {t('banner.acceptAll')}
          </Button>
        </div>
      </div>
    </div>
  )
}
