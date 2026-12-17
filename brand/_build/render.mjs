// Renders every brand asset to PNG (and the logo SVGs) using the site's own
// components and fonts, through the site's Vite dev server and the Chrome on this machine.
//
//   node brand/_build/render.mjs              everything
//   node brand/_build/render.mjs carousels    only jobs whose output path contains "carousels"
//
// Needs: npm install already done in the repo, and Google Chrome (or CHROME_PATH set).
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { startVite } from './vite.mjs'
import { ROOT } from './paths.mjs'
import { launch } from './chrome.mjs'
import { allJobs } from './jobs.mjs'

const filters = (process.argv[2] || '').split(',').filter(Boolean)
const jobs = allJobs().filter((j) => !filters.length || filters.some((f) => j.out.includes(f)))
if (!jobs.length) { console.error('No jobs match', filters.join(', ')); process.exit(1) }

const { server, base } = await startVite()
let chrome
let failed = 0
try {
  chrome = await launch()
  for (const job of jobs) {
    const out = join(ROOT, job.out)
    mkdirSync(dirname(out), { recursive: true })
    try {
      const scale = job.scale || 1
      // cut-outs keep a big viewport (so the site's phone layout never kicks in) and clip the picture
      const clip = !!job.clip
      await chrome.open(base + job.url, {
        w: clip ? 1400 : job.w, h: clip ? 1000 : job.h === 'auto' ? 600 : job.h,
        scale, transparent: !!job.transparent, reducedMotion: !!job.reducedMotion,
      })
      let { w, h } = job
      if (clip || h === 'auto') {
        ;({ w, h } = await chrome.evaluate('window.__size'))
        if (!clip) await chrome.resize({ w, h, scale })
      }
      if (job.svg || job.svgOut) {
        const svgPath = job.svg ? out : join(ROOT, job.svgOut)
        mkdirSync(dirname(svgPath), { recursive: true })
        writeFileSync(svgPath, await chrome.evaluate('window.__svg'))
      }
      if (job.files) {
        for (const f of await chrome.evaluate('window.__files')) {
          const p = join(ROOT, f.path)
          mkdirSync(dirname(p), { recursive: true })
          writeFileSync(p, f.b64 ? Buffer.from(f.b64, 'base64') : f.text)
        }
        writeFileSync(out, (await chrome.evaluate('window.__files.map((f) => f.path).join("\\n")')) + '\n')
      } else if (!job.svg) await chrome.shot(out, { w, h })
      console.log('ok  ', job.out, job.svg ? '' : `${Math.round(w * scale)}x${Math.round(h * scale)}`, job.svgOut ? '+ svg' : '')
    } catch (e) {
      failed++
      console.error('FAIL', job.out, String(e.message || e).split('\n')[0])
    }
  }
} finally {
  if (chrome) await chrome.close()
  await server.close()
}
console.log(`${jobs.length - failed} of ${jobs.length} rendered`)
process.exit(failed ? 1 : 0)
