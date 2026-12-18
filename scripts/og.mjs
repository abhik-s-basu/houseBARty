// Draws the link-preview images (1200x630 JPEG) for every drink and the home page
// into public/og/. Run it after changing a drink's look: npm run og
// Needs Playwright with Chromium: npm i -D playwright && npx playwright install chromium
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createServer } from 'vite'
import { DRINKS } from '../src/data/drinks.js'
import { THEMES } from '../src/lib/partyRules.js'

let chromium
try {
  ;({ chromium } = await import('playwright'))
} catch {
  try { ;({ chromium } = createRequire(import.meta.url)('playwright')) } catch { /* not installed */ }
}
if (!chromium) {
  console.error('Playwright is missing. Run: npm i -D playwright && npx playwright install chromium')
  process.exit(1)
}

mkdirSync('public/og', { recursive: true })
const server = await createServer({ server: { port: 5199, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1300, height: 700 }, deviceScaleFactor: 1 })

// invite-<theme>: the link preview for parties made with that invite design
const ids = ['home', 'invite', ...THEMES.filter((t) => t !== 'house').map((t) => `invite-${t}`), ...DRINKS.map((d) => d.id)]
const only = process.argv[2] ? new RegExp(process.argv[2]) : null
for (const id of ids.filter((x) => !only || only.test(x))) {
  await page.goto(`http://127.0.0.1:5199/?card=${id}&format=og`)
  const card = page.locator('.sc')
  await card.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(150)
  await card.screenshot({ path: `public/og/${id}.jpg`, type: 'jpeg', quality: 82 })
  process.stdout.write('.')
}
console.log(`\nWrote the images to public/og/ (pass a pattern, e.g. npm run og -- invite, to redo only some)`)
await browser.close()
await server.close()
