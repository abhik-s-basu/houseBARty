// Every file the renderer makes. `url` is served by the site's Vite dev server.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from './paths.mjs'
import { DRINKS, FLAVOR_AXES } from '../../src/data/drinks.js'

// sticker text -> file name
const STICKERS = {
  'जामुन': 'jamun', 'मसाला': 'masala', 'काला खट्टा': 'kala-khatta', 'आम पन्ना': 'aam-panna', 'कोकम': 'kokum',
  'अमरूद': 'amrood', 'शिकंजी': 'shikanji', 'ठंडाई': 'thandai', 'चाय': 'chai', 'पान': 'paan', 'तरबूज़': 'tarbooz',
  'इमली': 'imli', 'जलजीरा': 'jaljeera', 'नारियल': 'nariyal', 'आम': 'aam', 'पंच': 'punch', 'सांगरिया': 'sangria',
  'गुलाब': 'gulab', 'कापी': 'kaapi', classic: 'classic', quick: 'quick', 'पार्टी प्लान': 'party-plan',
}
export const REEL_DRINKS = ['minty-jamun-limonata', 'masala-rum-cola', 'kala-khatta-slush', 'kokum-gin-fizz', 'amrood-mirchi-margarita', 'chai-old-fashioned', 'negroni', 'mojito']
const q = encodeURIComponent

const T = '/brand/instagram/templates'
const POST = { w: 1080, h: 1350 }
const STORY = { w: 1080, h: 1920 }
const SQUARE = { w: 1080, h: 1080 }

export function allJobs() {
  const jobs = []
  const add = (out, url, size, extra = {}) => jobs.push({ out, url, ...size, ...extra })

  // ---- logo ----
  for (const v of ['night', 'paper', 'clear-light', 'clear-dark']) {
    const clear = v.startsWith('clear')
    for (const [w, scale] of [[1200, 2], [2400, 4]]) {
      add(`brand/logo/housebarty-wordmark-${v}-${w}.png`, `/brand/_build/logo.html?v=${v}`, { w: 600, h: 'auto' }, { scale, transparent: clear })
    }
    add(`brand/logo/housebarty-wordmark-${v}.svg`, `/brand/_build/logo.html?v=${v}&svg=1`, { w: 600, h: 'auto' }, { svg: true })
  }
  add('brand/logo/housebarty-icon-1080.png', '/brand/_build/icon.html', SQUARE)

  // ---- profile picture and highlight covers ----
  add('brand/instagram/profile/housebarty-profile-1080.png', '/brand/_build/icon.html?profile=1', SQUARE)
  for (const h of ['christmas', 'nye', 'desi-hits', 'classics', 'how-to', 'party-plan']) {
    add(`brand/instagram/highlights/highlight-${h}.png`, `/brand/_build/highlight.html?h=${h}`, STORY)
  }

  // ---- templates: one example each, from the sample data inside the template ----
  const ex = 'brand/instagram/templates/examples'
  for (const t of ['carousel-cover', 'carousel-recipe', 'carousel-list', 'carousel-menu', 'carousel-cta']) add(`${ex}/${t}.png`, `${T}/${t}.html`, POST)
  add(`${ex}/reel-cover.png`, `${T}/reel-cover.html`, STORY)
  add(`${ex}/reel-cover-grid-crop-guide.png`, `${T}/reel-cover.html?guides=1`, STORY)
  for (const t of ['story-poll', 'story-quiz', 'story-link', 'story-countdown']) {
    add(`${ex}/${t}.png`, `${T}/${t}.html`, STORY)
    add(`${ex}/${t}-guide.png`, `${T}/${t}.html?guides=1`, STORY)
  }

  // ---- ready-to-post carousels: every slides.json under carousels/ ----
  const cdir = join(ROOT, 'brand/instagram/carousels')
  if (existsSync(cdir)) {
    for (const name of readdirSync(cdir)) {
      const file = join(cdir, name, 'slides.json')
      if (!existsSync(file)) continue
      const { slides } = JSON.parse(readFileSync(file, 'utf8'))
      slides.forEach((s, i) => {
        const n = String(i + 1).padStart(2, '0')
        add(`brand/instagram/carousels/${name}/${n}-${s.template}.png`,
          `${T}/carousel-${s.template}.html?data=/brand/instagram/carousels/${name}/slides.json&slide=${i + 1}`, POST)
      })
    }
  }

  // ---- watermarks ----
  for (const v of ['light', 'dark', 'pill']) {
    for (const [suffix, scale] of [['', 1], ['@2x', 2]]) {
      add(`brand/watermark/housebarty-watermark-${v}${suffix}.png`, `/brand/_build/watermark.html?v=${v}`, { w: 400, h: 'auto' }, { scale, transparent: true })
    }
  }

  // ---- fonts: copy the site's woff2 files into brand/fonts ----
  add('brand/fonts/files.txt', '/brand/_build/fonts.html', { w: 200, h: 100 }, { files: true })

  // ---- reels: cut-out elements (PNG at 2x their size in a 1080-wide frame, plus SVG) ----
  const E = 'brand/reels/elements'
  const el = (name, params, nominal = 2) =>
    add(`${E}/${name}.png`, `/brand/_build/element.html?${params}&svg=1`, { w: 0, h: 'auto' }, { clip: true, transparent: true, scale: 2 * nominal, svgOut: `${E}/${name}.svg` })
  for (const v of ['light', 'dark']) {
    add(`${E}/wordmark-${v}.png`, `/brand/_build/logo.html?v=clear-${v}`, { w: 600, h: 'auto' }, { scale: 2, transparent: true })
    add(`${E}/wordmark-${v}.svg`, `/brand/_build/logo.html?v=clear-${v}&svg=1`, { w: 600, h: 'auto' }, { svg: true })
  }
  const stickers = [...new Set(DRINKS.map((d) => d.sticker)), 'पार्टी प्लान']
  for (const t of stickers) el(`sticker-${STICKERS[t] || t}`, `kind=sticker&text=${q(t)}`, 1)
  el('greeting-chalo-party', `kind=greeting&text=${q('चलो, party!')}`, 1)
  for (const a of FLAVOR_AXES) {
    for (const on of [0, 1]) el(`chip-${a.vibe.toLowerCase()}-${on ? 'on' : 'off'}`, `kind=chip&text=${q(a.vibe)}&color=${q(a.color)}&on=${on}`)
  }
  for (const w of ['qc', 'liquor', 'online', 'kitchen']) el(`tag-${{ qc: 'quick-app', liquor: 'liquor-shop', online: 'order-ahead', kitchen: 'kitchen' }[w]}`, `kind=tag&where=${w}`)
  el('pill-drink-responsibly', `kind=pill&text=${q('Drink responsibly. Book the cab before the second round.')}`)
  el('pill-legal-age', `kind=pill&text=${q('For people of legal drinking age where they live. Please drink responsibly.')}`)
  el('button-full-recipe-link-in-bio', `kind=button&style=rani&text=${q('Full recipe: link in bio')}`)
  el('button-full-recipe-link-in-bio-mango', `kind=button&style=mango&text=${q('Full recipe: link in bio')}`)
  el('button-plan-my-party', `kind=button&style=plan&text=${q('Plan my party')}`)
  el('hero-circle', 'kind=blob')

  // ---- reels: every step of the pour, for 8 hero drinks ----
  for (const id of REEL_DRINKS) {
    const d = DRINKS.find((x) => x.id === id)
    if (!d) continue
    const G = `brand/reels/glasses/${id}`
    d.steps.forEach((_, i) => add(`${G}/step-${i}.png`, `/brand/_build/glass.html?drink=${id}&step=${i}&settle=0&svg=1`, { w: 0, h: 'auto' },
      { clip: true, transparent: true, scale: 2, reducedMotion: true, svgOut: `${G}/step-${i}.svg` }))
    add(`${G}/finished.png`, `/brand/_build/glass.html?drink=${id}&svg=1`, { w: 0, h: 'auto' },
      { clip: true, transparent: true, scale: 2, reducedMotion: true, svgOut: `${G}/finished.svg` })
  }

  // ---- reels: 1080x1920 frames ----
  const F = '/brand/reels/frames'
  add('brand/reels/frames/hook.png', `${F}/hook.html`, STORY)
  add('brand/reels/frames/lower-third.png', `${F}/lower-third.html`, STORY, { transparent: true })
  add('brand/reels/frames/ingredients.png', `${F}/ingredients.html`, STORY, { transparent: true })
  add('brand/reels/frames/end.png', `${F}/end.html`, STORY)
  add('brand/reels/frames/safe-zones-guide.png', `${F}/safe-zones.html`, STORY, { transparent: true })

  return jobs
}
