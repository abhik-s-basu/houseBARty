import { DRINKS, CREW } from '../data/drinks.js'
import { INGREDIENTS, SPIRITS } from '../data/ingredients.js'
import { scaled, iceGrams, iceToBuy } from './amounts.js'

export const LEVELS = ['Easy', 'Medium', 'Hard']
export const ROUNDS = 2
const BOTTLE = 750

// Spirit families a drink is built on (vodka, gin, rum, ...)
export const spiritsOf = (drink) =>
  [...new Set(drink.ingredients.map(([id]) => INGREDIENTS[id].spirit).filter(Boolean))]

export function filterDrinks({ vibes = [], spirits = [], levels = [] }) {
  return DRINKS
    .filter((d) => vibes.every((k) => d.flavor[k] >= 3))
    .filter((d) => !spirits.length || spiritsOf(d).some((s) => spirits.includes(s)))
    .filter((d) => !levels.length || levels.includes(d.level))
    .map((d) => ({ d, score: vibes.reduce((s, k) => s + d.flavor[k], 0) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.d)
}

// ---------- "I have the booze": what can I make? ----------

function missingFor(drink, owned) {
  const missing = []
  for (const [id] of drink.ingredients) {
    const ing = INGREDIENTS[id]
    if (ing.optional || ing.where === 'kitchen' || owned.has(id)) continue
    // A bottle only stands in for one of its own family (dark rum for white rum, not vodka for tequila)
    const alts = (ing.alt || []).filter((a) => ing.where !== 'liquor' || (a !== '__kitchen' && (INGREDIENTS[a].where !== 'liquor' || INGREDIENTS[a].spirit === ing.spirit)))
    if (alts.includes('__kitchen') || alts.some((a) => owned.has(a))) continue
    missing.push(id)
  }
  return missing
}

// Is this already in the bar? Same rule as missingFor: the thing itself, or a stand-in from its own family
export function inBar(id, owned) {
  const ing = INGREDIENTS[id]
  if (!ing) return false
  if (owned.has(id)) return true
  return (ing.alt || []).some((a) => a !== '__kitchen' && owned.has(a) &&
    (ing.where !== 'liquor' || INGREDIENTS[a].where !== 'liquor' || INGREDIENTS[a].spirit === ing.spirit))
}

// Zero-proof drinks sit on their own shelf; the planner is about what to do with the bottles
const BOOZY = DRINKS.filter((d) => d.category !== 'zero')

export function fromInventory(ownedIds) {
  const owned = new Set(ownedIds)
  const ready = []
  const almost = []
  const unlocks = {}
  for (const d of BOOZY) {
    const missing = missingFor(d, owned)
    const liquor = missing.filter((id) => INGREDIENTS[id].where === 'liquor')
    const rest = missing.filter((id) => INGREDIENTS[id].where !== 'liquor')
    if (!missing.length) ready.push({ d, missing })
    else if (!liquor.length && rest.length <= 3) almost.push({ d, missing })
    else if (liquor.length === 1 && rest.length <= 2) {
      ;(unlocks[liquor[0]] ||= []).push({ d, missing: rest })
    }
  }
  const buy = Object.entries(unlocks)
    .map(([id, list]) => ({ id, drinks: list }))
    .sort((a, b) => b.drinks.length - a.drinks.length)
    .slice(0, 3)
  return { ready, almost: almost.sort((a, b) => a.missing.length - b.missing.length), buy }
}

// ---------- "I need to buy": what should we make? ----------

export function recommend({ vibes = [], spirits = [], effort = 'any', style = 'mix', count = 5 }) {
  const allowed = effort === 'Easy' ? ['Easy'] : effort === 'Medium' ? ['Easy', 'Medium'] : LEVELS
  const pool = BOOZY
    .filter((d) => allowed.includes(d.level))
    .filter((d) => !spirits.length || spiritsOf(d).some((s) => spirits.includes(s)))
    .map((d) => {
      const vibe = vibes.length ? vibes.reduce((s, k) => s + d.flavor[k], 0) / vibes.length : 3
      const styleBonus = style === 'mix'
        ? (d.category === 'desi' ? 0.6 : d.category === 'classic' ? 0.3 : 0)
        : d.category === style ? 2 : 0
      const effortBonus = effort === 'Hard' && d.level === 'Hard' ? 1 : 0
      return { d, score: vibe + styleBonus + effortBonus }
    })
    .sort((a, b) => b.score - a.score)

  // Keep variety: at most 2 drinks per spirit family unless the person picked spirits
  const picked = []
  const perSpirit = {}
  for (const { d } of pool) {
    const fam = spiritsOf(d)[0]
    if (!spirits.length && (perSpirit[fam] || 0) >= 2) continue
    picked.push(d)
    perSpirit[fam] = (perSpirit[fam] || 0) + 1
    if (picked.length >= count) break
  }
  return picked
}

// ---------- Combined shopping list for several drinks ----------

// `counts` (one number per drink) says how many of each to make. Without it every drink gets an
// even share of serves x rounds.
export function shoppingFor(drinks, serves, { skip = [], rounds = ROUNDS, counts = null } = {}) {
  if (!drinks.length) return { groups: {}, total: 0, each: 0 }
  const total = serves * rounds
  const each = Math.ceil(total / drinks.length)
  const sums = {}
  let ice = 0
  drinks.forEach((d, k) => {
    const n = counts ? counts[k] : each
    for (const [id, amount, unit] of d.ingredients) {
      // Ice is counted from each recipe (a hot toddy needs none, a slush needs a cupful)
      if (id === 'ice') { ice += iceGrams([id, amount, unit]) * n; continue }
      if (skip.includes(id)) continue
      const key = `${id}|${unit}`
      sums[key] = sums[key] || { id, unit, amount: 0 }
      sums[key].amount += amount * n
    }
  })
  const groups = { liquor: [], qc: [], online: [], kitchen: [] }
  for (const { id, unit, amount } of Object.values(sums)) {
    const ing = INGREDIENTS[id]
    let amt = scaled([id, amount, unit], 1)
    if (ing.where === 'liquor' && unit === 'ml') {
      const bottles = Math.ceil(amount / BOTTLE)
      amt = { main: `${bottles} bottle${bottles > 1 ? 's' : ''}`, hint: `${amount} ml` }
    }
    // The same thing measured two ways (4 laung in one drink, a pinch in another) stays on one line
    const same = groups[ing.where].find((x) => x.id === id)
    if (same) { same.main += ` + ${amt.main}`; same.hint = null } else groups[ing.where].push({ id, name: ing.name, ...amt })
  }
  if (ice > 0 && !skip.includes('ice')) groups.qc.push({ id: 'ice', name: 'Ice', ...iceToBuy(ice) })
  return { groups, total, each }
}

const PLAN_SIZE = { duo: 3, squad: 4, gang: 4, party: 5 }
const ROOM_MENU = 4

export const MAX_ROUNDS = 5
export const roundsOf = (a) => (Number.isInteger(a?.r) && a.r >= 1 && a.r <= MAX_ROUNDS ? a.r : ROUNDS)

export const crewById = (id) => CREW.find((c) => c.id === id) || CREW[1]

// "Gin", "Rum + Whisky": the base spirits of a drink, for its tile
export const spiritLabel = (drink) =>
  drink.category === 'zero'
    ? 'Zero-proof'
    : spiritsOf(drink).map((k) => SPIRITS.find((s) => s.key === k)?.label).filter(Boolean).join(' + ')

export function tipsFor(drinks) {
  const fams = [...new Set(drinks.flatMap(spiritsOf))]
  return SPIRITS.filter((s) => fams.includes(s.key))
}

// ---------- Plans in links ----------
// A plan travels in the URL as #plan-<base64url JSON>

export function encodePlan(plan) {
  const json = JSON.stringify(plan)
  const b64 = btoa(unescape(encodeURIComponent(json)))
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodePlan(code) {
  try {
    const b64 = code.replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(escape(atob(b64)))
    const p = JSON.parse(json)
    return p && (p.m === 'have' || p.m === 'buy') ? p : null
  } catch {
    return null
  }
}

// Everything the result screen and share card need, from the saved answers
// answers.n (a party room's live headcount) takes the place of the fixed crew sizes
export function buildPlan(answers) {
  const n = Number.isInteger(answers.n) && answers.n > 0 ? answers.n : 0
  const crew = n ? { id: 'room', label: String(n), serves: n } : crewById(answers.c)
  // A party room's menu is always four cocktails, so it doesn't change size as people RSVP
  const size = n ? ROOM_MENU : PLAN_SIZE[crew.id] || 4
  if (answers.m === 'have') {
    const owned = [...(answers.s || []), ...(answers.x || [])]
    const inv = fromInventory(owned)
    // The shareable menu: everything ready now, plus a few that need just one thing from a quick app
    const extra = inv.almost.filter((r) => r.missing.length === 1).slice(0, 4)
    const drinks = [...inv.ready.map((r) => r.d), ...extra.map((r) => r.d)]
    const toBuy = [...new Set(extra.flatMap((r) => r.missing))]
    return { ...answers, r: roundsOf(answers), crew, inv, drinks, ready: inv.ready.length, toBuy }
  }
  const drinks = answers.d?.length
    ? answers.d.map((id) => DRINKS.find((x) => x.id === id)).filter(Boolean)
    : recommend({ vibes: answers.v, spirits: answers.sp, effort: answers.e, style: answers.st, count: size })
  return { ...answers, r: roundsOf(answers), crew, drinks, shop: shoppingFor(drinks, crew.serves, { rounds: roundsOf(answers) }), tips: tipsFor(drinks) }
}
