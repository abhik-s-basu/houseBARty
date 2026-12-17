// Writes the slide JSON for the two ready-made carousels, pulling every recipe line,
// amount and where-to-buy tag from the site's own data (src/data, src/lib).
//   node brand/_build/content.mjs
// Re-run it after a recipe changes, then render: node brand/_build/render.mjs carousels
// You can also edit the JSON by hand; the renderer only reads the JSON.
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { DRINKS } from '../../src/data/drinks.js'
import { INGREDIENTS, PREP, WHERE } from '../../src/data/ingredients.js'
import { shoppingFor, ROUNDS } from '../../src/lib/match.js'
import { ROOT } from './paths.mjs'

const D = (id) => {
  const d = DRINKS.find((x) => x.id === id)
  if (!d) throw new Error(`No drink ${id}`)
  return d
}
const card = (d, extra = {}) => ({ id: d.id, name: d.name, meta: `${d.level} · ${d.time} min`, line: d.line, ...extra })
const usesOf = (ing) => DRINKS.filter((d) => d.ingredients.some((r) => r[0] === ing))
const stepWith = (d, re) => d.steps.find((s) => re.test(s.t))?.t
const sentences = (s) => s.match(/[^.]+\./g).map((x) => x.trim())
const RESP = 'Drink responsibly. Book the cab before the second round.'
const CTA = 'Full recipe and shopping list: link in bio'

function write(name, data) {
  const dir = join(ROOT, 'brand/instagram/carousels', name)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'slides.json'), JSON.stringify(data, null, 2) + '\n')
  console.log(`wrote brand/instagram/carousels/${name}/slides.json (${data.slides.length} slides)`)
}

// ---------------------------------------------------------------- No Angostura
{
  const chai = D('chai-old-fashioned')
  const jamun = D('minty-jamun-limonata')
  const negroni = D('negroni')
  const namak = usesOf('blackSalt')
  const peel = usesOf('orangePeel')
  const n = 6
  write('no-angostura', {
    caption: 'No Angostura? None of these recipes need it. The chai syrup’s laung and elaichi, a pinch of kala namak, or an orange peel do the same job. Full recipes and shopping lists at housebarty.com (link in bio). Drink responsibly.',
    common: { slideCount: n, footer: 'Save this for the shop →' },
    slides: [
      {
        template: 'cover', accent: chai.color, meta: `1/${n}`, sticker: chai.sticker,
        title: 'No Angostura?', line: 'Your kitchen already has it.',
        glasses: [{ id: chai.id, size: 560 }], footer: 'Swipe →',
      },
      {
        template: 'menu', accent: '#FF3D8B', meta: `2/${n}`,
        title: 'None of these recipes need it.',
        line: 'House-party cocktails you can make from a quick-commerce order and one trip to the liquor shop. No fancy bitters needed.',
        drinks: ['chai-old-fashioned', 'imli-whisky-sour', 'gulab-gin-sour', 'negroni', 'minty-jamun-limonata', 'shikanji-gnt'].map((id) => card(D(id))),
      },
      {
        template: 'recipe', accent: chai.color, meta: `3/${n}`, sticker: chai.sticker,
        title: 'The chai syrup’s laung and elaichi', line: INGREDIENTS.chaiSyrup.note.replace('Homemade (see prep). ', ''),
        glass: chai.id,
        leftHeading: 'You need', leftSmall: 'about 1 cup', leftWhere: 'kitchen',
        left: [
          { name: 'Water', amt: '1 cup' }, { name: 'Chai patti', amt: '2 tsp' }, { name: 'Elaichi', amt: '4' },
          { name: 'Laung', amt: '3' }, { name: 'Ginger', amt: '1 inch' }, { name: 'Sugar', amt: '½ cup' },
        ],
        rightHeading: 'Before guests arrive', rightTime: PREP.chaiSyrup.time,
        steps: [...sentences(PREP.chaiSyrup.how), stepWith(chai, /chai syrup/i)],
      },
      {
        template: 'recipe', accent: jamun.color, meta: `4/${n}`, sticker: jamun.sticker,
        title: 'A pinch of kala namak', line: 'Already in the kitchen. It goes in all of these.',
        glass: jamun.id,
        leftHeading: 'Goes in', leftWhere: 'kitchen',
        left: namak.map((d) => ({ name: d.name, amt: '' })),
        rightHeading: 'Make it',
        steps: [stepWith(jamun, /kala namak/i), stepWith(D('shikanji-gnt'), /kala namak/i), stepWith(D('aam-panna-mojito'), /kala namak/i)],
      },
      {
        template: 'recipe', accent: negroni.color, meta: `5/${n}`, sticker: negroni.sticker,
        title: 'Or an orange peel', line: 'One squeeze over the top does the job.',
        glass: negroni.id,
        leftHeading: 'Goes in', leftWhere: INGREDIENTS.orangePeel.where,
        left: peel.map((d) => ({ name: d.name, amt: '' })),
        rightHeading: 'Make it',
        steps: [stepWith(negroni, /orange peel/i), stepWith(chai, /orange peel/i)],
      },
      {
        template: 'cta', accent: '#FF3D8B', meta: `6/${n}`, hi: 'चलो, party!',
        title: CTA, glasses: [jamun.id, chai.id, negroni.id], small: 'Drink responsibly.',
      },
    ],
  })
}

// ---------------------------------------------------------------- NYE for 10
{
  const ids = ['minty-jamun-limonata', 'kala-khatta-slush', 'tarbooz-chaat-cooler']
  const drinks = ids.map(D)
  const people = 10
  const shop = shoppingFor(drinks, people, { rounds: ROUNDS })
  const made = shop.each * drinks.length
  const n = 8
  const melon = shop.groups.qc.find((x) => x.id === 'watermelon')
  if (melon) melon.hint = `≈ ${Math.round((parseInt(melon.main, 10) / 500) * 10) / 10} kg watermelon, blended`
  const rows = (k) => shop.groups[k].map(({ name, main, hint }) => ({ name, main, hint: hint || '' }))
  const prepIds = [...new Set(drinks.flatMap((d) => d.prep))]
  const swaps = drinks.flatMap((d) => d.ingredients.map(([id]) => id)).filter((id, i, a) => a.indexOf(id) === i && INGREDIENTS[id].swap && INGREDIENTS[id].where === 'online')

  write('nye-for-10', {
    caption: `NYE for ${people}: the complete shopping list. Three drinks that batch, ${ROUNDS} rounds each, sorted by where you buy it. Save this for the 31st. Full recipes at housebarty.com (link in bio). Drink responsibly. Book the cab before the second round.`,
    common: { slideCount: n, footer: 'Save this for the shop →' },
    slides: [
      {
        template: 'cover', accent: '#FF3D8B', meta: `1/${n}`, sticker: 'पार्टी प्लान',
        title: `NYE for ${people}`, line: 'The complete shopping list.',
        glasses: ids.map((id) => ({ id, size: 330 })), footer: 'Swipe →',
      },
      {
        template: 'menu', accent: '#FF3D8B', meta: `2/${n}`, layout: 'rows',
        title: 'The menu', line: `${ROUNDS} rounds for ${people}: ${shop.each} of each, ${made} drinks. All three batch.`,
        drinks: drinks.map((d) => card(d)),
      },
      {
        template: 'list', accent: WHERE.liquor.color, meta: `3/${n}`,
        title: 'Liquor shop', line: 'Spirits, wine and liqueurs from a licensed shop. Quick-commerce apps don’t sell alcohol in most cities.',
        groups: [{ where: 'liquor', items: rows('liquor') }],
      },
      {
        template: 'list', accent: WHERE.qc.color, meta: `4/${n}`,
        title: 'Quick app', line: 'Mixers, juice, mint, nimbu, ice. Delivered in 10–15 minutes.',
        groups: [{ where: 'qc', items: rows('qc') }],
      },
      {
        template: 'list', accent: WHERE.online.color, meta: `5/${n}`,
        title: 'Order ahead, and the kitchen', line: 'Jamun and kokum syrups. Order a day or two before the party.',
        groups: [
          { where: 'online', items: rows('online'), note: swaps.map((id) => `Can’t find it? ${INGREDIENTS[id].swap}.`).join(' ') },
          { where: 'kitchen', items: rows('kitchen'), note: 'Kala namak, jeera, chaat masala and the syrups you make at home.' },
        ],
      },
      {
        template: 'list', accent: WHERE.kitchen.color, meta: `6/${n}`,
        title: 'Before guests arrive', line: 'All of it fits in the hour before the doorbell.',
        groups: [{ items: prepIds.map((id) => ({ name: PREP[id].name, time: PREP[id].time, how: PREP[id].how })) }],
      },
      {
        template: 'menu', accent: '#FFB627', meta: `7/${n}`, layout: 'rows',
        title: 'Making a jug?', line: 'How each one batches.',
        drinks: drinks.map((d) => card(d, { line: d.batchTip })),
      },
      {
        template: 'cta', accent: '#FF3D8B', meta: `8/${n}`, hi: 'चलो, party!',
        title: CTA, glasses: ids, small: RESP,
      },
    ],
  })
}
