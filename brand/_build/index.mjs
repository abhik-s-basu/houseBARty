// Writes the file index into brand/README.md (between the files markers) and a steps.json
// next to each drink's glass frames, so a video can put the right caption on each frame.
//   node brand/_build/index.mjs
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, extname } from 'node:path'
import { ROOT } from './paths.mjs'
import { DRINKS } from '../../src/data/drinks.js'
import { REEL_DRINKS } from './jobs.mjs'

const BRAND = join(ROOT, 'brand')

// ---- steps.json for every exported drink ----
for (const id of REEL_DRINKS) {
  const d = DRINKS.find((x) => x.id === id)
  const dir = join(BRAND, 'reels/glasses', id)
  if (!d || !existsSync(dir)) continue
  writeFileSync(join(dir, 'steps.json'), JSON.stringify({
    id: d.id, name: d.name, sticker: d.sticker, line: d.line, glass: d.glass, color: d.color, color2: d.color2,
    frame: 'step-N.svg/png: 400x440 viewBox, the glass after step N; finished.svg/png: the card crop of the finished drink',
    steps: d.steps.map((s, i) => ({ n: i, file: `step-${i}`, action: s.a, caption: s.t })),
  }, null, 2) + '\n')
}

// ---- file index ----
function pngSize(file) {
  const b = readFileSync(file)
  return b.toString('ascii', 12, 16) === 'IHDR' ? `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` : ''
}
function svgSize(file) {
  const head = readFileSync(file, 'utf8').slice(0, 400)
  const w = head.match(/width="([\d.]+)"/)?.[1], h = head.match(/height="([\d.]+)"/)?.[1]
  return w && h ? `${w}x${h}` : ''
}
const kb = (n) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)
function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) return f.startsWith('.') ? [] : walk(p)
    return [p]
  })
}

const files = walk(BRAND).filter((p) => !p.endsWith('README.md'))
let total = 0
const groups = {}
for (const p of files) {
  const rel = relative(BRAND, p).replace(/\\/g, '/')
  const size = statSync(p).size
  total += size
  const ext = extname(p).toLowerCase()
  const dims = ext === '.png' ? pngSize(p) : ext === '.svg' ? svgSize(p) : ''
  const dir = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : '.'
  ;(groups[dir] ||= []).push(`| \`${rel.slice(dir === '.' ? 0 : dir.length + 1)}\` | ${dims} | ${kb(size)} |`)
}
const lines = [`${files.length} files, ${kb(total)} in all (README.md not counted).`, '']
for (const dir of Object.keys(groups).sort()) {
  lines.push(`**${dir === '.' ? 'brand/' : `brand/${dir}/`}**`, '', '| File | Pixels | Size |', '|---|---|---|', ...groups[dir], '')
}
const readme = join(BRAND, 'README.md')
const src = readFileSync(readme, 'utf8')
const out = src.replace(/<!-- files:start -->[\s\S]*<!-- files:end -->/, `<!-- files:start -->\n${lines.join('\n')}\n<!-- files:end -->`)
writeFileSync(readme, out)
console.log(`indexed ${files.length} files (${kb(total)})`)
