import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { AD_SECTIONS, ADSENSE_CLIENT, adsAllowedIn, isAdRoute } from '../../src/lib/adsense'
import nextConfig from '../../next.config'

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]))

test('ad routes are single articles only', () => {
  for (const l of ['en', 'fr', 'es']) for (const s of AD_SECTIONS) assert.equal(isAdRoute(`/${l}/${s}/a-page`), true)
  for (const p of ['/', '/en', '/en/insights', '/en/contact', '/en/privacy', '/en/cookies', '/en/terms', '/en/about', '/en/solutions', '/en/consulting/x', '/en/cost/canada/bc', '/en/procurement/canada/it', '/en/procurement/buyers/x', '/en/games/corbel', '/en/glossary/erp', '/de/insights/x', '/en/insights/x/y', '/team'])
    assert.equal(isAdRoute(p), false, p)
})

test('only the ad templates mount the ad script, and no file writes the tag into the page', () => {
  const sources = [...files('app'), ...files('src')].filter((f) => /\.tsx?$/.test(f))
  const mounts = sources.filter((f) => readFileSync(f, 'utf8').includes('<AdSenseScript')).sort()
  assert.deepEqual(mounts, AD_SECTIONS.map((s) => `app/[locale]/${s}/[slug]/page.tsx`).sort())
  assert.deepEqual(sources.filter((f) => readFileSync(f, 'utf8').includes('adsbygoogle.js')), ['src/components/ads/AdSenseScript.tsx'])
})

test('ads stay off in the EEA, the UK, Switzerland and when the country is unknown', () => {
  for (const c of ['GB', 'CH', 'FR', 'DE', 'ES', 'NO', 'IS', 'LI', 'RE', null, '', 'xx']) assert.equal(adsAllowedIn(c), false, String(c))
  for (const c of ['CA', 'US', 'MX']) assert.equal(adsAllowedIn(c), true, c)
})

test('only ad routes get the open policy, and it comes after the site policy it replaces', async () => {
  const rules = await nextConfig.headers!()
  const open = rules.filter((r) => r.headers.some((h) => h.key === 'Content-Security-Policy' && /script-src[^;]* https:( |;|$)/.test(h.value)))
  assert.equal(open.length, 1)
  assert.match(open[0].source, /insights\|compare\|work/)
  assert.ok(rules.indexOf(open[0]) > 0)
})

test('ads.txt and app-ads.txt name the same publisher', () => {
  for (const f of ['public/ads.txt', 'public/app-ads.txt']) assert.match(readFileSync(f, 'utf8'), new RegExp(`^google\\.com, ${ADSENSE_CLIENT.slice(3)}, DIRECT, f08c47fec0942fa0`, 'm'))
})
