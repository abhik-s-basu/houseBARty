// The host's final party menu: drinks picked from our catalog plus the host's own creations.
// Shared by the server (netlify/lib/party-core.mjs checks what the host sends) and the page.
//
// On the party record, `menu` is an ordered list. A string is a catalog drink id; an object is a
// drink of the host's own:
//   { n: name, t: what goes in it (the host's own words, only the host gets it back),
//     g: glass, c: colour, i: [ingredient ids], x: [garnishes], r: rim ('' | 'salt' | 'chilli') }
// null (or no list) means the host hasn't set one, and guests see the menu the RSVPs suggest.
import { INGREDIENTS } from '../data/ingredients.js'

export const MENU_MAX = 8
export const OWN = { name: 24, text: 240, ings: 6, garnish: 2 }

export const OWN_GLASSES = [
  ['highball', 'Tall'], ['rocks', 'Short'], ['coupe', 'Coupe'], ['wine', 'Balloon'], ['mug', 'Mug'], ['jar', 'Jar'],
]
// Colours a drink of your own can be (one read from the recipe can be any colour): the first of each pair is the bottom of the glass
export const OWN_COLOURS = [
  ['#F2B33D', '#FFE29A'], ['#E8553D', '#FFB08A'], ['#D63A7A', '#FF9CC4'], ['#7A2E8E', '#C98BDB'],
  ['#B5173F', '#F27A92'], ['#3A5BFF', '#9FB2FF'], ['#1FA6A0', '#9BE3D9'], ['#7DBE3C', '#D7F0A8'], ['#8A4B22', '#D8A06A'],
  ['#F4EEDC', '#FFFFFF'],
]
const COLOURS = OWN_COLOURS.map(([a]) => a)
const HEX = /^#[0-9A-F]{6}$/
export const OWN_GARNISH = [
  'lime', 'lemon', 'orange', 'mint', 'chilli', 'cinnamon', 'star', 'cherry', 'mango', 'pineapple', 'watermelon', 'guava',
  'kiwi', 'cucumber', 'grapefruit', 'basil', 'curry', 'rosemary', 'flower', 'anar', 'paan', 'beans', 'pista', 'dust', 'marshmallow',
]
const RIMS = { salt: '#FFFFFF', chilli: '#E0523A' }

// ---------- reading what the host typed ----------

// Words people use, mapped to our ingredients. Longer phrases come first so "ginger beer" wins over "ginger".
const WORDS = [
  [/coconut rum|malibu/, 'coconutRum'], [/dark rum|old monk|spiced rum/, 'darkRum'], [/\brum\b/, 'whiteRum'],
  [/vodka/, 'vodka'], [/\bgin\b/, 'gin'], [/whisk(e)?y|bourbon|scotch/, 'whisky'], [/tequila|mezcal/, 'tequila'],
  [/feni/, 'feni'], [/sparkling|prosecco|champagne|brut|bubbly/, 'sparklingWine'], [/\bwine\b|sangria/, 'redWine'],
  [/triple sec|cointreau|orange liqueur/, 'orangeLiqueur'], [/coffee liqueur|kahlua/, 'coffeeLiqueur'],
  [/vermouth/, 'vermouth'], [/campari|aperitif|aperol/, 'bitterAperitif'],
  [/ginger beer/, 'gingerBeer'], [/ginger ale/, 'gingerAle'], [/grapefruit tonic/, 'grapefruitTonic'], [/tonic/, 'tonic'],
  [/\bcola\b|\bcoke\b|thums/, 'cola'], [/sprite|7 ?up|lemon(-| )?(lime )?soda|lemonade/, 'lemonSoda'], [/soda|sparkling water/, 'soda'],
  [/orange juice|\boj\b/, 'orangeJuice'], [/pineapple/, 'pineappleJuice'], [/mango juice|mango pulp|\bmango\b(?! slice)/, 'mangoJuice'],
  [/guava|amrood/, 'guava'], [/cranberry/, 'cranberry'], [/apple juice/, 'appleJuice'], [/watermelon|tarbooz/, 'watermelon'],
  [/pomegranate juice|anar juice/, 'pomegranate'], [/coconut water|nariyal/, 'coconutWater'], [/coconut (milk|cream)/, 'coconutCream'],
  [/jamun/, 'jamunSyrup'], [/kala khatta/, 'kalaKhatta'], [/kokum/, 'kokum'], [/rooh afza|rose (syrup|sherbet|sharbat)/, 'roseSyrup'],
  [/aam panna|raw mango/, 'aamPanna'], [/jaljeera/, 'jaljeera'], [/thandai/, 'thandai'], [/imli|tamarind/, 'imli'],
  [/\blime\b|\blemon juice|nimbu/, 'lime'], [/sugar|simple syrup/, 'sugarSyrup'], [/honey|shahad/, 'honeySyrup'],
  [/\bgur\b|jaggery/, 'jaggerySyrup'], [/\bchai\b/, 'chaiSyrup'], [/coffee|espresso|decoction/, 'decoction'],
  [/butterfly pea|aparajita|blue pea/, 'butterflyPea'], [/earl grey|\btea\b/, 'earlGrey'],
  [/\bcream\b/, 'cream'], [/\bmilk\b/, 'fullCreamMilk'], [/chocolate/, 'darkChocolate'],
  [/mint|pudina/, 'mint'], [/basil|tulsi/, 'basil'], [/cucumber|kheera/, 'cucumber'], [/green chilli|mirchi|chilli|jalapeno/, 'greenChilli'],
  [/ginger|adrak/, 'ginger'], [/paan/, 'paan'], [/kiwi/, 'kiwi'], [/curry lea|kadi patta|kadhi patta/, 'curryLeaves'],
]
const GARNISH_WORDS = [
  [/mint|pudina/, 'mint'], [/\blime\b|nimbu/, 'lime'], [/\blemon\b/, 'lemon'], [/orange/, 'orange'], [/chilli|mirchi|jalapeno/, 'chilli'],
  [/cinnamon|dalchini/, 'cinnamon'], [/star anise|chakri/, 'star'], [/cherr/, 'cherry'], [/mango/, 'mango'], [/pineapple/, 'pineapple'],
  [/watermelon|tarbooz/, 'watermelon'], [/guava|amrood/, 'guava'], [/kiwi/, 'kiwi'], [/cucumber|kheera/, 'cucumber'],
  [/grapefruit/, 'grapefruit'], [/basil|tulsi/, 'basil'], [/curry lea|kadi patta|kadhi patta/, 'curry'], [/rosemary/, 'rosemary'],
  [/rose petal|petal|hibiscus|flower|gulkand/, 'flower'], [/pomegranate|anar/, 'anar'], [/paan/, 'paan'], [/coffee bean/, 'beans'],
  [/pista|pistachio/, 'pista'], [/nutmeg|jaiphal|cocoa|dust/, 'dust'], [/marshmallow/, 'marshmallow'],
]

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()
const mixHex = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t))
// How colourful a colour is: spirits and soda are near-white and should not decide the drink's colour
const vivid = (h) => { const [r, g, b] = hex(h); return Math.max(r, g, b) - Math.min(r, g, b) }
// Colour words in a recipe beat the ingredients ("blue curacao", "grenadine")
const COLOUR_WORDS = [
  [/blue|curacao|butterfly pea|aparajita/, '#3A5BFF'], [/grenadine|cherry syrup/, '#B5173F'],
  [/\bgreen\b(?! chil)|midori|matcha|kiwi/, '#7DBE3C'], [/\bpink\b|strawberr/, '#D63A7A'], [/purple|violet/, '#7A2E8E'],
]
const hash = (s) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7)

// Turn a free-text recipe into something we can draw: its ingredients, a glass, a colour, the garnish
export function readRecipe(text, name = '') {
  const t = ` ${String(text || '').toLowerCase()} `
  const all = `${t} ${String(name).toLowerCase()} `
  const i = []
  for (const [re, id] of WORDS) if (re.test(t) && !i.includes(id) && INGREDIENTS[id]) i.push(id)
  const x = []
  for (const [re, g] of GARNISH_WORDS) if (re.test(t) && !x.includes(g)) x.push(g)
  const r = /chilli salt|chili salt|tajin|mirchi rim/.test(t) ? 'chilli' : /salt|chaat masala|rim/.test(t) ? 'salt' : ''

  const has = (...ids) => ids.some((id) => i.includes(id))
  const long = has('soda', 'cola', 'lemonSoda', 'gingerAle', 'gingerBeer', 'tonic', 'grapefruitTonic', 'coconutWater')
  let g = 'highball'
  if (/hot|warm|mulled|toddy/.test(all) || has('chaiSyrup')) g = 'mug'
  else if (has('tonic', 'grapefruitTonic')) g = 'wine'
  else if (has('gingerBeer') || /mule/.test(all)) g = 'mug'
  else if (/punch|slush|frozen|jar|pitcher/.test(all)) g = 'jar'
  else if (!long && /martini|coupe|sour|shake|strain/.test(all)) g = 'coupe'
  else if (!long && (/neat|on the rocks|old fashioned|negroni|stir/.test(all) || (i.length && i.length <= 3 && has('whisky', 'darkRum', 'vermouth', 'bitterAperitif')))) g = 'rocks'

  const liquids = i.filter((id) => INGREDIENTS[id].color && !['mint', 'basil', 'curryLeaves', 'greenChilli', 'ginger', 'paan', 'cucumber', 'kiwi'].includes(id))
  const bright = [...liquids].sort((a, b) => vivid(INGREDIENTS[b].color) - vivid(INGREDIENTS[a].color))[0]
  let c = COLOUR_WORDS.find(([re]) => re.test(t))?.[1]
  if (c) { /* the host said what colour it is */ }
  else if (bright && vivid(INGREDIENTS[bright].color) > 40) c = INGREDIENTS[bright].color.toUpperCase()
  else if (has('cola', 'whisky', 'darkRum', 'decoction', 'coffeeLiqueur', 'jaggerySyrup')) c = '#8A4B22'
  else if (liquids.length) c = '#F4EEDC'
  else c = COLOURS[hash(name || text || 'x') % (COLOURS.length - 1)]

  return { i: i.slice(0, OWN.ings), x: x.slice(0, OWN.garnish), g, c, r }
}

// ---------- checking what the host sends (server) ----------

const clean = (v, max) => String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max)

// `drinkIds` is the catalog's ids. Throws a short code when something is off; returns null for "no menu".
export function cleanMenu(list, drinkIds) {
  if (list === null || list === undefined) return null
  if (!Array.isArray(list)) throw new Error('menu')
  const out = []
  const seen = new Set()
  for (const item of list.slice(0, MENU_MAX)) {
    if (typeof item === 'string') {
      if (!drinkIds.has(item) || seen.has(item)) continue
      seen.add(item)
      out.push(item)
      continue
    }
    if (!item || typeof item !== 'object') continue
    const n = clean(item.n, OWN.name)
    if (!/\p{L}/u.test(n) || seen.has(n.toLowerCase())) continue
    seen.add(n.toLowerCase())
    out.push({
      n,
      t: clean(item.t, OWN.text),
      g: OWN_GLASSES.some(([g]) => g === item.g) ? item.g : 'highball',
      c: HEX.test(String(item.c).toUpperCase()) ? String(item.c).toUpperCase() : COLOURS[0],
      i: [...new Set((Array.isArray(item.i) ? item.i : []).filter((id) => typeof id === 'string' && INGREDIENTS[id] && id !== 'ice'))].slice(0, OWN.ings),
      x: [...new Set((Array.isArray(item.x) ? item.x : []).filter((g) => OWN_GARNISH.includes(g)))].slice(0, OWN.garnish),
      r: item.r in RIMS ? item.r : '',
    })
  }
  return out.length ? out : null
}

// A drink's key for guests' picks: the catalog id, or "own:" and the name for the host's own
export const menuKey = (x) => (typeof x === 'string' ? x : `own:${x.n.toLowerCase()}`)

// What guests get: the host's own words stay with the host
export const guestMenu = (menu) => (menu ? menu.map((x) => (typeof x === 'string' ? x : { ...x, t: '' })) : null)

// ---------- drawing a drink of your own ----------

// A drink PourStage can draw: one mixed pour in the colour the host picked, ice, rim and garnish
export function ownDrink(o, key = 0) {
  const c = HEX.test(String(o.c)) ? o.c : COLOURS[0]
  // Darker at the bottom of the glass, lighter at the top
  const pair = OWN_COLOURS.find(([a]) => a === c) || [mixHex(c, '#000000', 0.12), mixHex(c, '#FFFFFF', 0.45)]
  const iced = o.g !== 'coupe' && o.g !== 'mug'
  const steps = [
    o.r && { a: 'rim', t: '', ing: [] },
    iced && { a: 'ice', t: '', ing: ['ice'] },
    { a: 'strain', t: '', ing: ['mix'] },
    { a: 'garnish', t: '', ing: [] },
  ].filter(Boolean)
  const names = (o.i || []).filter((id) => INGREDIENTS[id]).map((id) => INGREDIENTS[id].name)
  return {
    own: true,
    key: o.n ? `own:${o.n.toLowerCase()}` : '',
    // The id carries the look, so the drawing (ice placement) refreshes as the host changes it
    id: `own-${key}-${o.g}-${o.c}-${(o.x || []).join('.')}-${o.r}`,
    name: o.n,
    glass: o.g,
    color: pair[0],
    color2: pair[1],
    rim: RIMS[o.r] || null,
    garnish: o.x?.length ? o.x : [],
    ingredients: [['mix', 120, 'ml'], ...(iced ? [['ice', o.g === 'jar' ? 6 : 4, 'cubes']] : [])],
    steps,
    names,
    line: names.length ? names.slice(0, 4).join(', ') : 'The house special',
  }
}

// The host's menu as drinks to draw: catalog drinks as they are, the host's own as ownDrink()s
export function menuDrinks(menu, drinks) {
  if (!menu?.length) return null
  const byId = new Map(drinks.map((d) => [d.id, d]))
  const out = menu.map((x, k) => (typeof x === 'string' ? byId.has(x) && { ...byId.get(x), key: x } : ownDrink(x, k))).filter(Boolean)
  return out.length ? out : null
}
