'use client'

import { useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import Button from '@/src/components/ui/Button'
import Input from '@/src/components/ui/Input'
import Select from '@/src/components/ui/Select'
import ChipSelect from '@/src/components/ui/ChipSelect'
import ProgressBar from '@/src/components/ui/ProgressBar'
import FormStep from './FormStep'
import { trackFormStep, trackLeadFormConversion } from '@/src/lib/analytics'
import { getUtmParams } from '@/src/lib/utm'
import { siteConfig } from '@/src/config/site'
import { BUDGETS, COMPANY_SIZES, HONEYPOT_FIELD, INDUSTRIES, MAX_LENGTH, PROBLEMS, TIMELINES } from '@/src/lib/leads/options'
import AwayLine from './AwayLine'

// ─── Step configuration ────────────────────────────────────────────────────────
// Flip `multiSelect` per step to toggle between single- and multi-select chip UI.
const STEP_CONFIG = [
  { step: 1, multiSelect: false }, // Business info  ; Select dropdowns, flag unused
  { step: 2, multiSelect: true  }, // Challenges     ; ChipSelect, toggle here
  { step: 3, multiSelect: false }, // Timeline/Budget; Select dropdowns, flag unused
  { step: 4, multiSelect: false }, // Contact details; inputs, flag unused
] as const satisfies readonly { step: number; multiSelect: boolean }[]

const TOTAL_STEPS = STEP_CONFIG.length

// ─── Types ─────────────────────────────────────────────────────────────────────
interface FormData {
  industry: string
  companySize: string
  problems: string[]
  otherProblem: string
  timeline: string
  budget: string
  name: string
  company: string
  email: string
  phone: string
  message: string
}

interface FormErrors {
  industry?: string
  companySize?: string
  problems?: string
  timeline?: string
  budget?: string
  name?: string
  company?: string
  email?: string
}

const initialData: FormData = {
  industry: '',
  companySize: '',
  problems: [],
  otherProblem: '',
  timeline: '',
  budget: '',
  name: '',
  company: '',
  email: '',
  phone: '',
  message: '',
}

// ─── Solution → challenge pre-selection map ────────────────────────────────────
const SOLUTION_CHALLENGE_MAP: Record<string, string[]> = {
  'erp-implementation': ['outgrown'],
  'crm-implementation': ['disconnected'],
  'spreadsheet-operations': ['spreadsheets'],
  'mobile-warehouse-barcoding': ['manual'],
  'system-integration': ['disconnected'],
  'api-integrations': ['disconnected'],
  'ops-outgrown-tools': ['outgrown', 'no-scalability'],
  'vendor-management': ['outgrown'],
  'operational-process-foundations': ['manual'],
  'project-management': ['outgrown'],
  'ai-operations': ['outgrown', 'manual'],
}

// The assistant on hub and advertising pages saves the chat here when the visitor ticks "send this chat to Ray".
function savedBrief(): unknown {
  for (const store of [sessionStorage, localStorage]) {
    try {
      const raw = store.getItem('awesoon:brief')
      if (raw) return JSON.parse(raw)
    } catch {}
  }
  return undefined
}

function getPreSelectedChallenges(): string[] {
  if (typeof window === 'undefined') return []
  const referrer = document.referrer
  if (!referrer) return []
  try {
    const url = new URL(referrer)
    const match = url.pathname.match(/\/(?:solutions|automation|software-development|erp-crm|consulting)\/([^/]+)/)
    if (match) return SOLUTION_CHALLENGE_MAP[match[1] === 'software-selection' ? 'vendor-management' : match[1]] ?? []
  } catch { /* ignore */ }
  return []
}

// ─── Component ─────────────────────────────────────────────────────────────────
export default function MultiStepForm() {
  const t = useTranslations('contact')
  const locale = useLocale()
  const pathname = usePathname()

  const [step, setStep] = useState(1)
  // Step 2 is not rendered on the server, so reading the referrer here cannot cause a hydration mismatch.
  const [data, setData] = useState<FormData>(() => ({ ...initialData, problems: getPreSelectedChallenges() }))
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [savedOnly, setSavedOnly] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)

  const progress = ((step - 1) / TOTAL_STEPS) * 100
  // ─── Field helpers ──────────────────────────────────────────────────────────
  function updateField<K extends keyof FormData>(field: K, value: FormData[K]) {
    setData((prev) => ({ ...prev, [field]: value }))
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  // ─── Validation ─────────────────────────────────────────────────────────────
  function validateStep(currentStep: number): boolean {
    const newErrors: FormErrors = {}

    if (currentStep === 1) {
      if (!data.industry) newErrors.industry = t('validation.industryRequired')
      if (!data.companySize) newErrors.companySize = t('validation.companySizeRequired')
    }
    if (currentStep === 2) {
      if (data.problems.length === 0 && !data.otherProblem.trim()) {
        newErrors.problems = t('validation.problemRequired')
      }
    }
    if (currentStep === 3) {
      if (!data.timeline) newErrors.timeline = t('validation.timelineRequired')
      if (!data.budget) newErrors.budget = t('validation.budgetRequired')
    }
    if (currentStep === 4) {
      if (!data.name.trim()) newErrors.name = t('validation.nameRequired')
      if (!data.company.trim()) newErrors.company = t('validation.companyRequired')
      if (!data.email.trim()) {
        newErrors.email = t('validation.emailRequired')
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        newErrors.email = t('validation.emailInvalid')
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // ─── Navigation ─────────────────────────────────────────────────────────────
  function handleNext() {
    if (!validateStep(step)) return
    trackFormStep(step, t(`steps.${step}` as Parameters<typeof t>[0]))
    setStep((prev) => prev + 1)
  }

  function handleBack() {
    setStep((prev) => prev - 1)
  }

  // ─── Submit ─────────────────────────────────────────────────────────────────
  async function handleSubmit() {
    if (!validateStep(4)) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const response = await fetch('/api/submit-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          [HONEYPOT_FIELD]: honeypot,
          brief: savedBrief(),
          locale,
          submittedAt: new Date().toISOString(),
          sourceUrl: pathname,
          ...getUtmParams(),
        }),
        signal: AbortSignal.timeout(20000),
      })

      if (response.status === 429) {
        setSubmitError(t('error.rateLimit'))
        return
      }
      if (!response.ok) {
        setSubmitError(t('error.generic'))
        return
      }

      const result = (await response.json().catch(() => ({}))) as { saved?: boolean }
      trackLeadFormConversion()
      setSavedOnly(result.saved === false)
      setIsSuccess(true)
    } catch {
      setSubmitError(t('error.generic'))
    } finally {
      setIsSubmitting(false)
    }
  }

  // ─── Success state ──────────────────────────────────────────────────────────
  if (isSuccess) {
    return (
      <div className="text-center py-12 px-6">
        <div className="w-16 h-16 bg-success-light rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="font-heading font-bold text-2xl text-text-primary mb-3">
          {t('success.title')}
        </h2>
        <p className="text-text-secondary mb-6 max-w-md mx-auto">{t(savedOnly ? 'success.unsaved' : 'success.message')}</p>
        <AwayLine className="mx-auto mb-8 max-w-md text-left" />
        <a
          href={siteConfig.team.ray.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto flex max-w-xs items-center gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-white/10 dark:bg-secondary/45 hover:border-accent/40 dark:hover:border-white/20 transition-colors group"
        >
          <div className="relative flex-shrink-0">
            <Image
              src={siteConfig.team.ray.photo}
              alt={siteConfig.team.ray.name}
              width={48}
              height={48}
              className="rounded-full border-2 border-secondary/20"
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-white dark:bg-primary rounded-full flex items-center justify-center border border-neutral-200 dark:border-white/15">
              <svg className="w-3 h-3 text-[#0A66C2]" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </div>
          </div>
          <div className="text-left">
            <p className="font-semibold text-text-primary text-sm group-hover:text-accent transition-colors">{t('success.responderName')}</p>
            <p className="text-xs text-text-muted">{t('success.responderTitle')}</p>
          </div>
        </a>
      </div>
    )
  }

  // ─── Option sets ────────────────────────────────────────────────────────────
  const industryOptions = INDUSTRIES.map((o) => ({ value: o.value, label: t(`industries.${o.labelKey}`) }))
  const companySizeOptions = COMPANY_SIZES.map((o) => ({ value: o.value, label: t(`companySizes.${o.labelKey}`) }))
  const problemOptions = PROBLEMS.map((o) => ({ value: o.value, label: t(`problems.${o.labelKey}`) }))
  const timelineOptions = TIMELINES.map((o) => ({ value: o.value, label: t(`timelines.${o.labelKey}`) }))
  const budgetOptions = BUDGETS.map((o) => ({ value: o.value, label: t(`budgets.${o.labelKey}`) }))

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Step indicators */}
      <div className="mb-8">
        <ProgressBar value={progress} size="md" />
        <div className="flex justify-between mt-3">
          {STEP_CONFIG.map(({ step: s }) => (
            <span
              key={s}
              className={[
                'text-xs font-medium transition-colors',
                s === step
                  ? 'text-secondary dark:text-[#7D9CCB]'
                  : s < step
                  ? 'text-success'
                  : 'text-text-muted',
              ].join(' ')}
            >
              {t(`steps.${s}` as Parameters<typeof t>[0])}
            </span>
          ))}
        </div>
      </div>

      {/* Step 1: Business info */}
      <FormStep isActive={step === 1} title={t('steps.1')}>
        <Select
          id="industry"
          label={t('fields.industry')}
          options={industryOptions}
          placeholder={t('placeholders.selectIndustry')}
          value={data.industry}
          onChange={(e) => updateField('industry', e.target.value)}
          error={errors.industry}
          required
        />
        <Select
          id="companySize"
          label={t('fields.companySize')}
          options={companySizeOptions}
          placeholder={t('placeholders.selectCompanySize')}
          value={data.companySize}
          onChange={(e) => updateField('companySize', e.target.value)}
          error={errors.companySize}
          required
        />
      </FormStep>

      {/* Step 2: Challenges */}
      <FormStep isActive={step === 2} title={t('steps.2')}>
        <ChipSelect
          options={problemOptions}
          value={data.problems}
          onChange={(values) => updateField('problems', values)}
          multiSelect={STEP_CONFIG[1].multiSelect}
          label={t('fields.problems')}
          error={errors.problems}
          required={data.problems.length === 0 && !data.otherProblem.trim()}
        />
        <div className="mt-6 flex flex-col gap-1">
          <label htmlFor="otherProblem" className="text-sm font-medium text-text-primary">
            {t('fields.otherProblem')}
          </label>
          <textarea
            id="otherProblem"
            rows={4}
            maxLength={MAX_LENGTH.otherProblem}
            value={data.otherProblem}
            onChange={(e) => updateField('otherProblem', e.target.value)}
            placeholder={t('placeholders.otherProblem')}
            className={[
              'w-full rounded-lg border bg-surface-elevated px-4 py-3 text-base text-text-primary dark:border-white/10 dark:bg-secondary/55 dark:text-text-inverse',
              'placeholder:text-text-muted dark:placeholder:text-neutral-500',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary dark:focus:border-accent',
              'border-neutral-300 hover:border-neutral-400 dark:hover:border-white/20 resize-y min-h-28',
            ].join(' ')}
          />
        </div>
      </FormStep>

      {/* Step 3: Timeline & Budget */}
      <FormStep isActive={step === 3} title={t('steps.3')}>
        <Select
          id="timeline"
          label={t('fields.timeline')}
          options={timelineOptions}
          placeholder={t('placeholders.selectTimeline')}
          value={data.timeline}
          onChange={(e) => updateField('timeline', e.target.value)}
          error={errors.timeline}
          required
        />
        <Select
          id="budget"
          label={t('fields.budget')}
          options={budgetOptions}
          placeholder={t('placeholders.selectBudget')}
          value={data.budget}
          onChange={(e) => updateField('budget', e.target.value)}
          error={errors.budget}
          required
        />
      </FormStep>

      {/* Step 4: Contact details */}
      <FormStep isActive={step === 4} title={t('steps.4')}>
        <Input
          id="name"
          label={t('fields.name')}
          maxLength={MAX_LENGTH.name}
          type="text"
          value={data.name}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder={t('placeholders.name')}
          error={errors.name}
          required
          autoComplete="name"
        />
        <Input
          id="company"
          label={t('fields.company')}
          maxLength={MAX_LENGTH.company}
          type="text"
          value={data.company}
          onChange={(e) => updateField('company', e.target.value)}
          placeholder={t('placeholders.company')}
          error={errors.company}
          required
          autoComplete="organization"
        />
        <Input
          id="email"
          label={t('fields.email')}
          maxLength={MAX_LENGTH.email}
          type="email"
          value={data.email}
          onChange={(e) => updateField('email', e.target.value)}
          placeholder={t('placeholders.email')}
          error={errors.email}
          required
          autoComplete="email"
        />
        <Input
          id="phone"
          label={t('fields.phone')}
          maxLength={MAX_LENGTH.phone}
          type="tel"
          value={data.phone}
          onChange={(e) => updateField('phone', e.target.value)}
          autoComplete="tel"
        />
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={HONEYPOT_FIELD}>{t('fields.honeypot')}</label>
          <input
            id={HONEYPOT_FIELD}
            name={HONEYPOT_FIELD}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>
        <div className="mt-2 space-y-2 text-sm text-text-secondary">
          <p>{t('submitNote.next')}</p>
          <p>
            {t.rich('submitNote.privacy', {
              link: (chunks) => (
                <a href={`/${locale}/privacy`} className="underline underline-offset-2 hover:text-accent">
                  {chunks}
                </a>
              ),
            })}
          </p>
          <AwayLine />
        </div>
      </FormStep>

      {/* Submit error */}
      {submitError && (
        <div role="alert" className="mt-4 p-4 bg-error-light border border-error/20 rounded-lg">
          <p className="text-sm text-error">{submitError}</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center gap-3 mt-8">
        {step > 1 && (
          <Button variant="ghost" onClick={handleBack} disabled={isSubmitting}>
            {t('buttons.back')}
          </Button>
        )}
        <div className="ml-auto">
          {step < TOTAL_STEPS ? (
            <Button variant="primary" size="md" onClick={handleNext}>
              {t('buttons.next')}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={handleSubmit}
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting ? t('buttons.submitting') : t('buttons.submit')}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
