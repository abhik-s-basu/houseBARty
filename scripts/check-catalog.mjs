// Checks the drink catalog before every build: `npm run check`
// Catches typos that would otherwise only show up as a broken card or a blank animation.
import { readFileSync } from 'node:fs'

const dir = new URL('../src/data/catalog/', import.meta.url)
const load = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'))

const { drinks } = load('drinks.json')
const { ingredients, availabilityChecked } = load('ingredients.json')
const { prep } = load('prep.json')
const schema = load('drinks.schema.json').$defs.drink
const enums = Object.fromEntries(
  ['category', 'shelf', 'level', 'glass', 'tags', 'garnish'].map((k) => {
    const p = schema.properties[k]
    return [k, new Set(p.enum || p.items.enum)]
  }),
)
const ACTIONS = new Set(schema.properties.steps.items.properties.a.enum)
const AXES = ['sweet', 'sour', 'spicy', 'fruity', 'fizzy', 'strong']
const HEX = /^#[0-9A-Fa-f]{6}$/
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const WHERE = new Set(['qc', 'liquor', 'online', 'kitchen'])

const errors = []
const err = (where, msg) => errors.push(`${where}: ${msg}`)

// Ingredients
if (!/^\d{4}-\d{2}$/.test(availabilityChecked)) err('ingredients.json', 'availabilityChecked should look like 2026-12')
for (const [id, ing] of Object.entries(ingredients)) {
  if (!ing.name) err(`ingredient ${id}`, 'no name')
  if (!WHERE.has(ing.where)) err(`ingredient ${id}`, `where "${ing.where}" should be qc, liquor, online or kitchen`)
  if (!HEX.test(ing.color || '')) err(`ingredient ${id}`, 'color should be a #RRGGBB hex')
  for (const a of ing.alt || []) if (a !== '__kitchen' && !ingredients[a]) err(`ingredient ${id}`, `alt "${a}" is not an ingredient`)
}

// Prep
for (const [id, p] of Object.entries(prep)) {
  for (const k of ['name', 'time', 'how']) if (!p[k]) err(`prep ${id}`, `missing ${k}`)
}

// Drinks
const seen = new Set()
const allowed = new Set(Object.keys(schema.properties))
for (const d of drinks) {
  const w = `drink ${d.id || d.name || '?'}`
  for (const k of schema.required) if (!(k in d)) err(w, `missing "${k}"`)
  for (const k of Object.keys(d)) if (!allowed.has(k)) err(w, `unknown field "${k}"`)
  if (!SLUG.test(d.id)) err(w, 'id should be lower-case words joined by hyphens')
  if (seen.has(d.id)) err(w, 'duplicate id')
  seen.add(d.id)
  for (const k of ['category', 'level', 'glass']) if (!enums[k].has(d[k])) err(w, `${k} "${d[k]}" is not one of ${[...enums[k]].join(', ')}`)
  if (d.category === 'desi' && !enums.shelf.has(d.shelf)) err(w, `desi drinks need a shelf: one of ${[...enums.shelf].join(', ')}`)
  if (d.category !== 'desi' && 'shelf' in d) err(w, 'only desi drinks have a shelf; the others sit on their category\'s shelf')
  for (const t of d.tags || []) if (!enums.tags.has(t)) err(w, `unknown tag "${t}"`)
  for (const g of d.garnish || []) if (!enums.garnish.has(g)) err(w, `garnish "${g}" has no drawing; use one of ${[...enums.garnish].join(', ')}`)
  if ((d.garnish || []).length > 2) err(w, 'at most two garnishes')
  for (const k of ['color', 'color2']) if (!HEX.test(d[k] || '')) err(w, `${k} should be a #RRGGBB hex`)
  if (d.rim !== null && !HEX.test(d.rim || '')) err(w, 'rim should be a hex colour or null')
  for (const k of AXES) {
    const v = d.flavor?.[k]
    if (!Number.isInteger(v) || v < 0 || v > 5) err(w, `flavor.${k} should be a whole number 0–5`)
  }
  if (!(d.time >= 1)) err(w, 'time should be at least 1 minute')
  if (!d.hue) err(w, 'hue is empty')
  if ((d.jugaad || '').trim().length < 20) err(w, 'jugaad tip is missing or too short')
  if (!d.source?.name) err(w, 'source.name is empty')

  const used = new Set()
  for (const row of d.ingredients || []) {
    const [id, amount, unit] = row
    if (row.length !== 3 || typeof amount !== 'number' || typeof unit !== 'string') err(w, `ingredient row ${JSON.stringify(row)} should be [id, amount, unit]`)
    if (!ingredients[id]) err(w, `ingredient "${id}" is not in ingredients.json`)
    if (used.has(id + unit)) err(w, `ingredient "${id}" listed twice`)
    used.add(id + unit)
  }
  const listed = new Set((d.ingredients || []).map((r) => r[0]))
  for (const p of d.prep || []) if (!prep[p]) err(w, `prep "${p}" is not in prep.json`)
  for (const [i, s] of (d.steps || []).entries()) {
    if (!ACTIONS.has(s.a)) err(w, `step ${i + 1} action "${s.a}" is not one of ${[...ACTIONS].join(', ')}`)
    if (!s.t) err(w, `step ${i + 1} has no text`)
    for (const id of s.ing || []) if (!listed.has(id)) err(w, `step ${i + 1} uses "${id}", which is not in the ingredient list`)
  }
  if (d.steps?.at(-1)?.a !== 'garnish' && d.garnish?.length) err(w, 'has a garnish but the last step is not "garnish"')

  // Derived fields that must stay in step with the ingredients
  const fams = [...new Set((d.ingredients || []).map(([id]) => ingredients[id]?.spirit).filter(Boolean))]
  if (JSON.stringify(fams) !== JSON.stringify(d.spirits)) err(w, `spirits should be ${JSON.stringify(fams)}`)
  if ((d.category === 'zero') !== (fams.length === 0)) err(w, d.category === 'zero' ? 'zero-proof drink contains a spirit' : 'no spirit: put it on the "zero" shelf')
  if (!fams.length && !d.tags.includes('zero-proof')) err(w, 'add the "zero-proof" tag')
  if (d.hot && d.glass !== 'mug') err(w, 'hot drinks go in a mug')
}

// Shelves (src/data/drinks.js): every drink has a home, every tile draws drinks from its own shelf
const { SHELVES, shelfOf } = await import('../src/data/drinks.js')
const { SPECIALS } = await import('../src/data/specials.js')
const shelfIds = new Set(SHELVES.map((s) => s.id))
for (const d of drinks) if (!shelfIds.has(shelfOf(d))) err(`drink ${d.id}`, `no shelf "${shelfOf(d)}" in SHELVES`)
for (const s of SHELVES) {
  if (!drinks.some((d) => shelfOf(d) === s.id)) err(`shelf ${s.id}`, 'has no drinks')
  if (s.fan?.length !== 3) err(`shelf ${s.id}`, 'fan should list three drinks')
  for (const id of s.fan || []) {
    const d = drinks.find((x) => x.id === id)
    if (!d || shelfOf(d) !== s.id) err(`shelf ${s.id}`, `fan drink "${id}" is not on this shelf`)
  }
}

// Seasonal specials (the ribbon above the counter picker): real drinks, sane date windows
const mdOk = (v) => /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v || '')
for (const sp of SPECIALS) {
  if (!mdOk(sp.from) || !mdOk(sp.to)) err(`special ${sp.id}`, 'from and to should be MM-DD')
  if (sp.countdown && !mdOk(sp.countdown)) err(`special ${sp.id}`, 'countdown should be MM-DD')
  if (!sp.drinks?.length) err(`special ${sp.id}`, 'lists no drinks')
  for (const { id } of sp.drinks || []) if (!drinks.some((d) => d.id === id)) err(`special ${sp.id}`, `no drink "${id}"`)
}

if (errors.length) {
  console.error(`Catalog check failed (${errors.length}):\n  ` + errors.join('\n  '))
  process.exit(1)
}
const label = (d) => (d.category === 'desi' ? `desi/${d.shelf}` : d.category)
const by = drinks.reduce((m, d) => ({ ...m, [label(d)]: (m[label(d)] || 0) + 1 }), {})
console.log(`Catalog OK: ${drinks.length} drinks (${Object.entries(by).map(([k, n]) => `${k} ${n}`).join(', ')}), ${Object.keys(ingredients).length} ingredients, ${Object.keys(prep).length} prep recipes.`)
