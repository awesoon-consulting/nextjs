import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const base = (process.argv[2] ?? 'http://localhost:4517').replace(/\/$/, '')
const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'capability-statement')

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  for (const locale of ['en', 'fr', 'es']) {
    const res = await page.goto(`${base}/${locale}/public-sector/capability-statement`, { waitUntil: 'networkidle' })
    if (!res?.ok()) throw new Error(`${locale}: HTTP ${res?.status()}`)
    await page.emulateMedia({ media: 'print' })
    const height = await page.locator('.cs-sheet').evaluate((el) => el.scrollHeight)
    const file = path.join(outDir, `awesoon-capability-statement-${locale}.pdf`)
    let scale = Math.min(1, 1056 / height)
    while ((await page.pdf({ format: 'Letter', printBackground: true, preferCSSPageSize: true, scale })).toString('latin1').match(/\/Type\s*\/Page\b/g).length > 1) {
      scale -= 0.02
    }
    await page.pdf({ path: file, format: 'Letter', printBackground: true, preferCSSPageSize: true, scale })
    console.log(`wrote ${path.relative(process.cwd(), file)} at scale ${scale.toFixed(3)}`)
  }
} finally {
  await browser.close()
}
