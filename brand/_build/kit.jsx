// Runtime for every brand template. It loads the site's own fonts, styles.css and
// components, fills the template's {{placeholders}} from JSON, mounts the glasses,
// waits for the fonts, then sets window.__ready so the renderer can take the picture.
//
// Template contract (see brand/instagram/templates/*.html):
//   <template id="tpl"> ...markup with {{key}}, {{{rawHtml}}}, {{#list}}...{{/list}}, {{^key}}...{{/key}} </template>
//   <script type="application/json" id="sample"> {...default data...} </script>
//   URL ?data=/brand/.../file.json&slide=2  uses that JSON instead (slides[n] merged over "common")
//
// Custom tags the kit turns into site elements:
//   <hb-glass drink="minty-jamun-limonata" size="380" circle shadow="#FF3D8B"></hb-glass>  PourStage in the mango circle
//   <hb-glass drink="negroni" size="200" plain></hb-glass>                                 PourStage on its own
//   <hb-glass drink="kokum-gin-fizz" size="420" step="0" circle></hb-glass>               a frame of the pour animation
//   <hb-bars drink="..."></hb-bars>                                                       the share card's flavour bars
//   <hb-where tag="qc|liquor|online|kitchen"></hb-where>                                  where-to-buy pill
//   any .sc-sticker whose text starts with a Latin letter gets the nimbu "latin" style
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource/yatra-one/devanagari.css'
import '@fontsource/yatra-one/latin.css'
import '../../src/styles.css'
import './kit.css'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { MotionConfig } from 'motion/react'
import PourStage from '../../src/components/PourStage.jsx'
import { DRINKS, FLAVOR_AXES } from '../../src/data/drinks.js'
import { WHERE } from '../../src/data/ingredients.js'

const params = new URLSearchParams(location.search)
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// A very small mustache: {{key}} {{{key}}} {{#key}}..{{/key}} {{^key}}..{{/key}} {{.}} and dotted keys
function lookup(ctx, key) {
  if (key === '.') return ctx.__item ?? ctx
  return key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), ctx)
}
export function fill(tpl, ctx) {
  tpl = tpl.replace(/\{\{([#^])\s*([\w.]+)\s*\}\}([\s\S]*?)\{\{\/\s*\2\s*\}\}/g, (_, kind, key, inner) => {
    const v = lookup(ctx, key)
    const truthy = Array.isArray(v) ? v.length > 0 : !!v
    if (kind === '^') return truthy ? '' : fill(inner, ctx)
    if (!truthy) return ''
    if (Array.isArray(v)) {
      return v.map((item, i) => fill(inner, { ...ctx, ...(typeof item === 'object' ? item : {}), __item: item, __i: i + 1 })).join('')
    }
    return fill(inner, typeof v === 'object' ? { ...ctx, ...v } : ctx)
  })
  tpl = tpl.replace(/\{\{\{\s*([\w.]+)\s*\}\}\}/g, (_, k) => String(lookup(ctx, k) ?? ''))
  return tpl.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k) => esc(lookup(ctx, k)))
}

async function loadData() {
  const src = params.get('data')
  let data = src ? await (await fetch(src)).json() : JSON.parse(document.getElementById('sample')?.textContent || '{}')
  if (data.slides) {
    const i = Number(params.get('slide') || 1) - 1
    data = { ...(data.common || {}), ...data.slides[i], slideNo: i + 1, slideCount: data.slides.length }
  }
  // any other URL parameter overrides a field: ?title=Hello or ?set.title=Hello
  const reserved = ['data', 'slide', 'guides', 'settle', 'svg', 'show']
  for (const [k, v] of params) if (!reserved.includes(k)) data[k.startsWith('set.') ? k.slice(4) : k] = v
  return data
}

const drinkById = (id) => {
  const d = DRINKS.find((x) => x.id === id)
  if (!d) throw new Error(`No drink called ${id}`)
  return d
}

function Glass({ el }) {
  const drink = drinkById(el.getAttribute('drink'))
  const size = Number(el.getAttribute('size') || 380)
  const step = el.getAttribute('step') ? Number(el.getAttribute('step')) : null
  const stage = step === null ? <PourStage drink={drink} mode="static" /> : <PourStage drink={drink} step={step} />
  if (el.hasAttribute('plain')) {
    return <span className="k-glass" style={{ width: size, height: Number(el.getAttribute('h') || size) }}>{stage}</span>
  }
  const shadow = el.getAttribute('shadow')
  return (
    <span className="sc-art" style={{ width: size, height: size, '--d2': drink.color2, ...(shadow ? { boxShadow: `${Math.round(size / 38)}px ${Math.round(size / 38)}px 0 ${shadow}` } : {}) }}>
      {stage}
    </span>
  )
}

function Bars({ el }) {
  const drink = drinkById(el.getAttribute('drink'))
  return (
    <div className="sc-bars">
      {FLAVOR_AXES.map((a) => (
        <span key={a.key}>
          <span className="sc-bar"><i style={{ height: `${Math.max(drink.flavor[a.key], 0.3) * 20}%`, background: a.color }} /></span>
          <small>{a.label === 'Spirit-forward' ? 'Strong' : a.label}</small>
        </span>
      ))}
    </div>
  )
}

function mountAll(root) {
  const jobs = []
  root.querySelectorAll('hb-glass').forEach((el) => jobs.push([el, <Glass el={el} />, !!el.getAttribute('step')]))
  root.querySelectorAll('hb-bars').forEach((el) => jobs.push([el, <Bars el={el} />, false]))
  for (const [el, node, animated] of jobs) {
    const r = createRoot(el)
    flushSync(() => r.render(<MotionConfig reducedMotion={animated ? 'never' : 'always'}>{node}</MotionConfig>))
  }
  root.querySelectorAll('hb-where').forEach((el) => {
    const w = WHERE[el.getAttribute('tag')]
    el.outerHTML = `<span class="sc-where" style="background:${w.color}">${esc(el.textContent.trim() || w.short)}</span>`
  })
  // data-drink="id" on any element sets --d / --d2 to that drink's colours (as the plan card does)
  root.querySelectorAll('[data-drink]').forEach((el) => {
    const d = drinkById(el.getAttribute('data-drink'))
    el.style.setProperty('--d', d.color)
    el.style.setProperty('--d2', d.color2)
  })
  root.querySelectorAll('.sc-sticker').forEach((el) => {
    if (/^[a-z]/i.test(el.textContent.trim())) el.classList.add('latin')
  })
  return jobs.some((j) => j[2])
}

// data-fit="380": shrink the text until the element is at most 380px tall and no word sticks out
// (so long owner-edited copy still fits the slide)
function fitText(root) {
  root.querySelectorAll('[data-fit]').forEach((el) => {
    const maxH = Number(el.getAttribute('data-fit')) || Infinity
    const start = parseFloat(getComputedStyle(el).fontSize)
    let size = start
    while ((el.offsetHeight > maxH || el.scrollWidth > el.clientWidth + 1) && size > start * 0.4) {
      size -= 2
      el.style.fontSize = `${size}px`
    }
  })
}

const frame = () => new Promise((r) => requestAnimationFrame(() => r()))

async function main() {
  const data = await loadData()
  window.__data = data
  const root = document.getElementById('canvas')
  root.innerHTML = fill(document.getElementById('tpl').innerHTML, data)
  if (params.has('guides')) document.body.classList.add('guides')
  const animated = mountAll(root)
  await document.fonts.load("800 40px 'Bricolage Grotesque Variable'")
  await document.fonts.load("40px 'Yatra One'", 'चलो')
  await document.fonts.ready
  fitText(root)
  if (window.__afterFill) await window.__afterFill(data)
  // a pour-animation frame needs the motion to finish settling
  if (animated) await new Promise((r) => setTimeout(r, Number(params.get('settle') || 2600)))
  await frame(); await frame()
  const bad = [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family)
  if (bad.length) throw new Error(`Fonts failed: ${bad.join(', ')}`)
  window.__ready = true
}

main().catch((e) => { console.error(e); window.__error = String(e && e.stack || e) })
