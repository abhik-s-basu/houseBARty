import { INGREDIENTS } from '../data/ingredients.js'

const FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' }
const half = (n) => {
  const r = Math.round(n * 2) / 2
  const whole = Math.floor(r)
  const frac = FRAC[r - whole] || ''
  return whole ? `${whole}${frac}` : frac || '½'
}
const nice = (n) => (Number.isInteger(n) ? String(n) : n < 1 ? (n === 0.25 ? '¼' : n === 0.5 ? '½' : n === 0.75 ? '¾' : n.toFixed(2)) : String(Math.round(n * 10) / 10))

// One serve of an ingredient row, scaled to `count` drinks
export function scaled([id, amount, unit], count) {
  const ing = INGREDIENTS[id]
  const n = amount * count
  if (id === 'ice') {
    const kg = Math.max(1, Math.ceil(count * 0.3 * 2) / 2)
    return { main: `${kg} kg`, hint: `about ${Math.ceil(kg)} bag${kg > 1 ? 's' : ''}` }
  }
  if (unit === 'ml') {
    let main = n >= 1000 ? `${nice(n / 1000)} L` : `${n} ml`
    let hint = null
    if (ing.spirit && n >= 180) hint = `≈ ${nice(Math.ceil((n / 750) * 4) / 4)} bottle${n > 750 ? 's' : ''} of 750 ml`
    if (id === 'lime') hint = `≈ ${Math.ceil(n / 20)} nimbu`
    return { main, hint }
  }
  if (id === 'mint' && n > 24) {
    const b = Math.ceil(n / 40)
    return { main: `${b} bunch${b > 1 ? 'es' : ''}`, hint: `about ${n} leaves` }
  }
  if (unit === 'tsp' && n >= 3) return { main: `${half(n / 3)} tbsp`, hint: null }
  if (unit === 'tbsp' || unit === 'tsp') return { main: `${half(n)} ${unit}`, hint: null }
  if (unit === 'pinch') return { main: n === 1 ? 'a pinch' : n <= 4 ? `${n} pinches` : `${half(n / 8)} tsp`, hint: null }
  return { main: `${nice(n)} ${unit}`, hint: null }
}

export function shoppingText(drink, count) {
  const groups = {}
  drink.ingredients.forEach((row) => {
    const ing = INGREDIENTS[row[0]]
    const amt = scaled(row, count)
    ;(groups[ing.where] ||= []).push(`• ${ing.name}: ${amt.main}${amt.hint ? ` (${amt.hint})` : ''}${ing.optional ? ' (optional)' : ''}`)
  })
  const label = { liquor: 'Liquor shop', qc: 'Blinkit / Zepto / Instamart', online: 'Order a day ahead (Amazon / BigBasket)', kitchen: 'From the kitchen' }
  const lines = [`🍹 ${drink.name} for ${count} — houseBARty`, '']
  ;['liquor', 'qc', 'online', 'kitchen'].forEach((k) => {
    if (groups[k]) lines.push(`${label[k]}`, ...groups[k], '')
  })
  return lines.join('\n').trim()
}
