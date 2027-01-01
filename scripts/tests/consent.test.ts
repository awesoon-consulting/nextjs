import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { CONSENT_KEY, getConsent, hasConsent, setConsent } from '../../src/lib/consent'
import { gtagLoaderScript, trackEmailClick, trackLeadFormConversion } from '../../src/lib/analytics'

type Call = unknown[]
let calls: Call[]
const store = new Map<string, string>()

beforeEach(() => {
  calls = []
  store.clear()
  const w = {
    gtag: (...args: unknown[]) => calls.push(args),
    dataLayer: [] as unknown[],
  }
  Object.assign(globalThis, {
    window: w,
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  })
  process.env.NEXT_PUBLIC_GADS_CONVERSION_FORM_SUBMIT = 'AW-1/form'
  process.env.NEXT_PUBLIC_GADS_CONVERSION_EMAIL_CLICK = 'AW-1/email'
})

const conversions = () => calls.filter((c) => c[0] === 'event' && c[1] === 'conversion')
const events = (name: string) => calls.filter((c) => c[0] === 'event' && c[1] === name)

test('no choice yet: no analytics event and no Ads conversion', () => {
  trackLeadFormConversion()
  trackEmailClick()
  assert.equal(calls.length, 0)
})

test('analytics only: analytics events fire, Ads conversions do not', () => {
  setConsent({ necessary: true, analytics: true, marketing: false })
  trackLeadFormConversion()
  assert.equal(events('form_submit').length, 1)
  assert.equal(conversions().length, 0)
})

test('marketing only: Ads conversions fire, analytics events do not', () => {
  setConsent({ necessary: true, analytics: false, marketing: true })
  trackLeadFormConversion()
  trackEmailClick()
  assert.equal(events('form_submit').length, 0)
  assert.deepEqual(
    conversions().map((c) => (c[2] as { send_to: string }).send_to),
    ['AW-1/form', 'AW-1/email']
  )
})

test('a choice saved before AdSense was named is asked again', () => {
  store.set(CONSENT_KEY, JSON.stringify({ necessary: true, analytics: true, marketing: true, version: 2 }))
  assert.equal(getConsent(), null)
  assert.equal(hasConsent(), false)
  trackLeadFormConversion()
  assert.equal(calls.length, 0)
})

test('a saved choice round-trips with necessary always on', () => {
  setConsent({ necessary: false, analytics: true, marketing: false })
  assert.deepEqual(getConsent(), { necessary: true, analytics: true, marketing: false })
  assert.equal(hasConsent(), true)
})

function runLoader(granted: { analytics: boolean; marketing: boolean }[]) {
  const pushed: unknown[][] = []
  const scripts: { src: string }[] = []
  const win: Record<string, unknown> = {}
  win.dataLayer = []
  win.gtag = (...args: unknown[]) => pushed.push(args)
  win.requestIdleCallback = (fn: () => void) => fn()
  const ctx = vm.createContext({
    window: win,
    dataLayer: win.dataLayer,
    requestIdleCallback: win.requestIdleCallback,
    document: {
      createElement: () => ({}) as { src: string },
      head: { appendChild: (s: { src: string }) => scripts.push(s) },
    },
  })
  vm.runInContext(gtagLoaderScript('G-TEST', 'AW-TEST'), ctx)
  for (const g of granted) (win.loadGtag as (g: unknown) => void)(g)
  const configured = pushed.filter((c) => c[0] === 'config').map((c) => c[1])
  return { configured, scripts }
}

test('loader: analytics consent configures Google Analytics only', () => {
  const { configured, scripts } = runLoader([{ analytics: true, marketing: false }])
  assert.deepEqual(configured, ['G-TEST'])
  assert.equal(scripts.length, 1)
  assert.match(scripts[0].src, /id=G-TEST$/)
})

test('loader: marketing consent configures Google Ads only', () => {
  const { configured } = runLoader([{ analytics: false, marketing: true }])
  assert.deepEqual(configured, ['AW-TEST'])
})

test('loader: nothing granted loads nothing', () => {
  const { configured, scripts } = runLoader([{ analytics: false, marketing: false }])
  assert.deepEqual(configured, [])
  assert.equal(scripts.length, 0)
})

test('loader: adding marketing later configures Ads once, with one script tag', () => {
  const { configured, scripts } = runLoader([
    { analytics: true, marketing: false },
    { analytics: true, marketing: true },
    { analytics: true, marketing: true },
  ])
  assert.deepEqual(configured, ['G-TEST', 'AW-TEST'])
  assert.equal(scripts.length, 1)
})
