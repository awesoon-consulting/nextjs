'use client'

import { siteConfig } from '@/src/config/site'

export interface ErrorCopy {
  title: string
  message: string
  retry: string
  home: string
  emailPrompt: string
}

export default function ErrorView({ copy, locale, retry }: { copy: ErrorCopy; locale: string; retry: () => void }) {
  const email = siteConfig.contact.email
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-white px-4 py-24 dark:bg-primary">
      <div className="relative max-w-lg text-center">
        <h1 className="mb-4 font-heading text-3xl font-bold text-text-primary dark:text-text-inverse sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mb-8 text-lg text-text-secondary dark:text-neutral-400">{copy.message}</p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 font-semibold text-text-inverse transition-colors hover:bg-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-white dark:text-[#0A0A0A] dark:hover:bg-[#E5E5E5] dark:focus-visible:ring-offset-primary"
          >
            {copy.retry}
          </button>
          <a
            href={`/${locale}`}
            className="inline-flex items-center justify-center rounded-full border-2 border-accent px-6 py-3 font-semibold text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-white/20 dark:text-white dark:hover:bg-white/[0.08] dark:focus-visible:ring-offset-primary"
          >
            {copy.home}
          </a>
        </div>
        <p className="mt-8 text-sm text-text-secondary dark:text-neutral-400">
          {copy.emailPrompt}{' '}
          <a href={`mailto:${email}`} className="font-semibold text-accent underline dark:text-[#7D9CCB]">
            {email}
          </a>
        </p>
      </div>
    </section>
  )
}
