import { toBlob } from 'html-to-image'
import { INGREDIENTS, WHERE } from '../data/ingredients.js'
import { scaled } from './amounts.js'
import { encodePlan } from './match.js'

// The public address of the site. Shared links always point here, even from a local copy.
export const SITE_URL = (() => {
  const env = import.meta.env.VITE_SITE_URL
  if (env) return env.endsWith('/') ? env : env + '/'
  return location.origin + location.pathname.replace(/[^/]*$/, '')
})()

// /d/<id>/ is a tiny static page with the drink's preview image (for WhatsApp) that forwards to #<id>
export const drinkUrl = (drink) => `${SITE_URL}d/${drink.id}/`
export const planUrl = (answers) => `${SITE_URL}#plan-${encodePlan(answers)}`

export const waLink = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`

export function drinkText(drink, serves = 1) {
  const ings = drink.ingredients
    .filter(([id]) => !INGREDIENTS[id].optional)
    .map((row) => {
      const amt = scaled(row, serves)
      return `• ${INGREDIENTS[row[0]].name}: ${amt.main}`
    })
  return [
    `🍹 *${drink.name}*`,
    drink.line,
    '',
    `*You need${serves > 1 ? ` (for ${serves})` : ''}:*`,
    ...ings,
    '',
    '*Make it:*',
    ...drink.steps.map((s, i) => `${i + 1}. ${s.t}`),
    '',
    `Watch the pour: ${drinkUrl(drink)}`,
    '— via houseBARty 🎉',
  ].join('\n')
}

export function planText(plan) {
  const lines = [`🎉 *Party plan for ${plan.crew.label} people* — houseBARty`, '']
  if (plan.m === 'have') {
    const bar = [...(plan.s || []), ...(plan.x || [])].map((id) => INGREDIENTS[id]?.name).filter(Boolean)
    lines.push('*In the bar:*', bar.join(', '), '')
    const ready = plan.drinks.slice(0, plan.ready)
    const later = plan.drinks.slice(plan.ready)
    if (ready.length) lines.push('*Ready to pour:*', ...ready.map((d) => `• ${d.name}`), '')
    if (later.length) {
      lines.push(`*After a quick-app run (${plan.toBuy.map((id) => INGREDIENTS[id].name.toLowerCase()).join(', ')}):*`, ...later.map((d) => `• ${d.name}`), '')
    }
  } else {
    lines.push('*On the menu:*', ...plan.drinks.map((d) => `• ${d.name}`), '')
    lines.push('*Shopping list (2 rounds):*')
    for (const k of ['liquor', 'qc', 'online']) {
      const g = plan.shop.groups[k]
      if (!g?.length) continue
      lines.push(`_${WHERE[k].label}_`, ...g.map((x) => `• ${x.name}: ${x.main}${x.hint && k !== 'liquor' ? ` (${x.hint})` : ''}`))
    }
    lines.push('')
  }
  lines.push(`Full plan with recipes: ${planUrl(stripPlan(plan))}`)
  return lines.join('\n')
}

// Only the answers travel in the link, not the computed results
export function stripPlan(p) {
  const out = { m: p.m, c: p.c }
  if (p.m === 'have') Object.assign(out, { s: p.s, x: p.x })
  else Object.assign(out, { v: p.v, sp: p.sp, e: p.e, st: p.st, d: p.drinks.map((d) => d.id) })
  return out
}

// ---------- images ----------

export async function cardBlob(node, w, h) {
  await document.fonts?.ready
  // Render twice: the first pass warms the font and image cache in some browsers
  await toBlob(node, { width: w, height: h, pixelRatio: 1, cacheBust: false }).catch(() => null)
  return toBlob(node, { width: w, height: h, pixelRatio: 1, style: { transform: 'none', margin: '0' } })
}

export const canShareFiles = () => {
  try {
    const f = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' })
    return !!navigator.canShare?.({ files: [f] })
  } catch {
    return false
  }
}

export async function shareImage(blob, name, text) {
  const file = new File([blob], name, { type: 'image/png' })
  await navigator.share({ files: [file], text })
}

export function download(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export async function copyImage(blob) {
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
}

export const canCopyImage = () => typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers and http pages: fall back to a hidden textarea
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}
