import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { HUB_SPOKES, getSpokeView } from '../../src/data/hubs'
import { getAllTermSlugs } from '../../src/data/glossary'
import { IN_PRACTICE } from '../../src/data/glossary/in-practice'
import { getAllInsightSlugs, getInsightBySlug, insights } from '../../src/data/insights'
import { getAllSolutionSlugs } from '../../src/data/solutions'

const LOCALES = ['en', 'fr', 'es'] as const
const messages = Object.fromEntries(LOCALES.map((l) => [l, JSON.parse(readFileSync(`messages/${l}.json`, 'utf8'))]))

test('no two service pages share their how, keep or FAQ text', () => {
  for (const l of LOCALES) {
    const seen = new Map<string, string>()
    for (const slug of [...Object.values(HUB_SPOKES).flat(), 'maintenance']) {
      const v = getSpokeView(slug, l, (k) => k)!
      assert.ok(v.howItRuns?.length && v.keep?.length && v.faq?.length, `${l} ${slug}`)
      for (const text of [...v.howItRuns, ...v.keep, ...v.faq.map((f) => f.a)]) {
        assert.ok(!seen.has(text), `${l}: ${slug} repeats ${seen.get(text)}: ${text}`)
        seen.set(text, slug)
      }
    }
  }
})

test('glossary examples belong to real terms and exist in every language', () => {
  const slugs = new Set(getAllTermSlugs())
  for (const [slug, entry] of Object.entries(IN_PRACTICE)) {
    assert.ok(slugs.has(slug), slug)
    for (const l of LOCALES) assert.ok(entry[l].example && entry[l].check.length === 3, `${l} ${slug}`)
  }
})

test('every article is complete in three languages and links to real pages', () => {
  const all = new Set(getAllInsightSlugs())
  assert.equal(all.size, insights.length)
  const solutions = new Set(getAllSolutionSlugs())
  for (const { slug, title, category, relatedSlugs, relatedSolutionSlugs } of insights) {
    for (const r of relatedSlugs) assert.ok(all.has(r), `${slug} -> ${r}`)
    for (const r of relatedSolutionSlugs) assert.ok(solutions.has(r), `${slug} -> ${r}`)
    for (const l of LOCALES) {
      assert.ok(messages[l].insights.categories[category], `${l} ${category}`)
      const p = getInsightBySlug(slug, l)!
      if (l !== 'en') assert.notEqual(p.title, title, `${l} ${slug} is not translated`)
      assert.ok(!/—/.test(p.content + p.title + p.excerpt), `${l} ${slug} has an em dash`)
    }
  }
})
