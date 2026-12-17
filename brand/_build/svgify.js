// Turns a simple, already-rendered site element (sticker, chip, tag, pill, button, circle)
// into a standalone SVG: boxes become rects with the same fill, outline, radius and hard
// offset shadow; text becomes <text> in the same font, with the font embedded.
// Works for single-line elements built from boxes and text, which is all the brand kit needs.

const FONT_CACHE = {}

function fontFaces() {
  const faces = []
  for (const sheet of document.styleSheets) {
    let rules
    try { rules = sheet.cssRules } catch { continue }
    for (const r of rules) if (r instanceof CSSFontFaceRule) faces.push(r)
  }
  return faces
}

async function b64(url) {
  if (FONT_CACHE[url]) return FONT_CACHE[url]
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer())
  let bin = ''
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  return (FONT_CACHE[url] = btoa(bin))
}

// The site's font files, as [{ family, alias, range, url }] (Latin and Devanagari subsets only)
export function siteFonts() {
  const want = [
    { re: /Bricolage/, alias: 'HB Bricolage', ranges: [/U\+0+-0*FF\b/i] },
    { re: /Yatra/, alias: 'HB Yatra', ranges: [/U\+0+-0*FF\b/i, /U\+0?900/i] },
  ]
  // Fontsource's single-subset files (Yatra One) carry no unicode-range, so name it from the file
  const RANGES = {
    devanagari: 'U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FF',
    latin: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
  }
  const out = []
  for (const f of fontFaces()) {
    const family = f.style.getPropertyValue('font-family').replace(/["']/g, '')
    const url = f.style.getPropertyValue('src').match(/url\("?([^")]+)"?\)/)[1]
    const fromFile = /-devanagari-/.test(url) ? RANGES.devanagari : /-latin-(?!ext)/.test(url) ? RANGES.latin : ''
    const range = f.style.getPropertyValue('unicode-range') || fromFile
    const w = want.find((x) => x.re.test(family))
    if (!w || !w.ranges.some((r) => r.test(range))) continue
    const subset = /U\+0?900/i.test(range) ? 'devanagari' : 'latin'
    out.push({ family, alias: w.alias, range, url, subset, weight: f.style.getPropertyValue('font-weight'), stretch: f.style.getPropertyValue('font-stretch') })
  }
  return out
}

const num = (v) => parseFloat(v) || 0
const r2 = (n) => Math.round(n * 100) / 100
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const isClear = (c) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c)
function hex(c) {
  const m = c.match(/[\d.]+/g)
  if (!m) return c
  const [r, g, b, a = 1] = m.map(Number)
  const h = '#' + [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase()
  return a < 1 ? { h, a } : h
}
const fillAttr = (c, name = 'fill') => {
  const v = hex(c)
  return typeof v === 'string' ? `${name}="${v}"` : `${name}="${v.h}" ${name}-opacity="${r2(v.a)}"`
}
function angleOf(el) {
  const t = getComputedStyle(el).transform
  if (!t || t === 'none') return 0
  const m = t.match(/matrix\(([^)]+)\)/)
  if (!m) return 0
  const [a, b] = m[1].split(',').map(Number)
  return (Math.atan2(b, a) * 180) / Math.PI
}
// "rgb(42, 10, 59) 5px 5px 0px 0px" -> { color, x, y }
function hardShadow(s) {
  if (!s || s === 'none') return null
  const color = s.match(/rgba?\([^)]+\)|#[0-9a-f]+/i)?.[0]
  const nums = s.replace(color, '').trim().split(/\s+/).map(num)
  return { color, x: nums[0], y: nums[1] }
}
function radialFrom(bg, id) {
  // radial-gradient(circle at 35% 30%, rgb(255, 211, 107), rgb(255, 182, 39) 60%)
  const m = bg.match(/radial-gradient\(circle at ([\d.]+)% ([\d.]+)%, (rgba?\([^)]+\))(?: 0%)?, (rgba?\([^)]+\)) ([\d.]+)%\)/)
  if (!m) return null
  const [, cx, cy, c1, c2, stop] = m
  const fx = cx / 100, fy = cy / 100
  const r = Math.hypot(Math.max(fx, 1 - fx), Math.max(fy, 1 - fy))
  return {
    def: `<radialGradient id="${id}" cx="${fx}" cy="${fy}" r="${r2(r)}"><stop offset="0" stop-color="${hex(c1)}"/><stop offset="${stop / 100}" stop-color="${hex(c2)}"/></radialGradient>`,
    fill: `url(#${id})`,
  }
}

// root: the element to convert. scale: width/height multiplier for the SVG's default size.
export async function toSVG(root, { scale = 1, title = '' } = {}) {
  const angle = angleOf(root)
  const saved = root.style.transform
  root.style.transform = 'none'
  const all = [root, ...root.querySelectorAll('*')]
  const savedKids = all.slice(1).map((el) => [el, el.style.transform])
  all.slice(1).forEach((el) => { if (angleOf(el) === 0) el.style.transform = 'none' })
  const box = root.getBoundingClientRect()
  const ox = box.left, oy = box.top

  const defs = []
  const parts = []
  const used = new Set()
  let gid = 0
  let maxShadow = { x: 0, y: 0 }

  for (const el of all) {
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden') continue
    const r = el.getBoundingClientRect()
    const x = r.left - ox, y = r.top - oy, w = r.width, h = r.height
    const bw = num(cs.borderTopWidth)
    const rawRad = cs.borderTopLeftRadius
    const rad = Math.min(rawRad.endsWith('%') ? (num(rawRad) / 100) * Math.min(w, h) : num(rawRad), w / 2, h / 2)
    const sh = hardShadow(cs.boxShadow)
    const grad = cs.backgroundImage !== 'none' ? radialFrom(cs.backgroundImage, `g${gid++}`) : null
    const hasBg = !isClear(cs.backgroundColor) || grad
    const op = num(cs.opacity) < 1 ? ` opacity="${r2(num(cs.opacity))}"` : ''
    if (sh && (hasBg || bw)) {
      parts.push(`<rect x="${r2(x + sh.x)}" y="${r2(y + sh.y)}" width="${r2(w)}" height="${r2(h)}" rx="${r2(rad)}" ${fillAttr(sh.color)}${op}/>`)
      if (el === root) maxShadow = { x: Math.max(0, sh.x), y: Math.max(0, sh.y) }
    }
    if (hasBg || bw) {
      if (grad) defs.push(grad.def)
      const fill = grad ? `fill="${grad.fill}"` : hasBg ? fillAttr(cs.backgroundColor) : 'fill="none"'
      const stroke = bw ? ` ${fillAttr(cs.borderTopColor, 'stroke')} stroke-width="${r2(bw)}"` : ''
      parts.push(`<rect x="${r2(x + bw / 2)}" y="${r2(y + bw / 2)}" width="${r2(w - bw)}" height="${r2(h - bw)}" rx="${r2(Math.max(0, rad - bw / 2))}" ${fill}${stroke}${op}/>`)
    }
    // text directly inside this element
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !node.textContent.trim()) continue
      const raw = node.textContent
      const start = raw.search(/\S/)
      const text = raw.trim().replace(/\s+/g, ' ')
      const range = document.createRange()
      range.setStart(node, start)
      range.setEnd(node, start + raw.trim().length)
      const tr = range.getBoundingClientRect()
      // baseline: a zero-size inline box sitting on the text's own line (wrapped, so flex
      // containers like chips and buttons do not turn the probe into a flex item)
      const wrap = document.createElement('span')
      const probe = document.createElement('span')
      probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'
      node.replaceWith(wrap)
      wrap.append(node, probe)
      const base = probe.getBoundingClientRect().top - oy
      wrap.replaceWith(node)
      const fam = /Yatra/.test(cs.fontFamily) ? "'HB Yatra', 'HB Bricolage'" : "'HB Bricolage'"
      used.add(/Yatra/.test(cs.fontFamily) ? 'HB Yatra' : 'HB Bricolage')
      const fvs = cs.fontVariationSettings !== 'normal' ? `;font-variation-settings:${cs.fontVariationSettings.replace(/"/g, "'")}` : ''
      const ls = cs.letterSpacing !== 'normal' ? `;letter-spacing:${cs.letterSpacing}` : ''
      parts.push(`<text x="${r2(tr.left - ox)}" y="${r2(base)}" ${fillAttr(cs.color)} style="font-family:${fam};font-weight:${cs.fontWeight};font-size:${cs.fontSize}${ls}${fvs}">${esc(text)}</text>`)
    }
  }
  root.style.transform = saved
  savedKids.forEach(([el, t]) => { el.style.transform = t })

  // canvas: the box plus its shadow, turned by the element's own tilt
  const W = box.width + maxShadow.x, H = box.height + maxShadow.y
  const cx = box.width / 2, cy = box.height / 2
  const rad = (angle * Math.PI) / 180
  const pts = [[0, 0], [W, 0], [0, H], [W, H]].map(([px, py]) => [
    cx + (px - cx) * Math.cos(rad) - (py - cy) * Math.sin(rad),
    cy + (px - cx) * Math.sin(rad) + (py - cy) * Math.cos(rad),
  ])
  const pad = 2
  const minX = Math.min(...pts.map((p) => p[0])) - pad, maxX = Math.max(...pts.map((p) => p[0])) + pad
  const minY = Math.min(...pts.map((p) => p[1])) - pad, maxY = Math.max(...pts.map((p) => p[1])) + pad
  const vw = maxX - minX, vh = maxY - minY

  const faces = []
  for (const f of siteFonts()) {
    if (!used.has(f.alias)) continue
    const data = await b64(f.url)
    faces.push(`@font-face{font-family:'${f.alias}';src:url(data:font/woff2;base64,${data}) format('woff2');font-weight:${f.weight || 'normal'};${f.stretch && f.stretch !== 'normal' ? `font-stretch:${f.stretch};` : ''}unicode-range:${f.range}}`)
  }
  const size = { w: Math.ceil(vw * scale), h: Math.ceil(vh * scale) }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}" viewBox="${r2(minX)} ${r2(minY)} ${r2(vw)} ${r2(vh)}"${title ? ` role="img" aria-label="${esc(title)}"` : ''}>
${title ? `<title>${esc(title)}</title>\n` : ''}${faces.length ? `<style>${faces.join('')}</style>\n` : ''}${defs.length ? `<defs>${defs.join('')}</defs>\n` : ''}<g${angle ? ` transform="rotate(${r2(angle)} ${r2(cx)} ${r2(cy)})"` : ''}>
${parts.join('\n')}
</g>
</svg>
`
  // where the element's box sits inside the SVG canvas, so the PNG can be cropped the same
  return { svg, size, crop: { x: box.left + minX, y: box.top + minY, w: vw, h: vh } }
}
