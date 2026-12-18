// Seasonal specials: a ribbon above "Pick a counter" on the home page, shown only inside its
// date window (month-day, inclusive; a window can run over New Year). Drink ids are checked by
// scripts/check-catalog.mjs, so a typo fails the build.
export const SPECIALS = [
  {
    id: 'christmas',
    word: 'क्रिसमस',
    title: 'Christmas special',
    sub: 'Six drinks for the 25th: plum cake in a glass, eggnog that met kheer, a red bubbly that takes a minute and a big pot of mulled wine.',
    from: '12-01',
    to: '01-06',
    countdown: '12-25',
    drinks: [
      { id: 'plum-cake-old-fashioned', note: 'Kerala plum cake, in a glass' },
      { id: 'elaichi-eggnog', note: 'Eggnog that met kheer' },
      { id: 'poinsettia', note: 'Red bubbly, ready in a minute' },
      { id: 'gingerbread-gur-white-russian', note: 'Gingerbread, made with gur' },
      { id: 'hot-buttered-rum', note: 'Warm, buttery and spiced' },
      { id: 'mulled-wine', note: 'The party classic, in a big pot' },
    ],
  },
]

const md = (s) => Number(s.replace('-', ''))

// The special running on `date`, if any. ?special=<id> shows one out of season (for previews).
export function activeSpecial(date = new Date(), force = null) {
  if (force) return SPECIALS.find((s) => s.id === force) || null
  const today = (date.getMonth() + 1) * 100 + date.getDate()
  return SPECIALS.find(({ from, to }) => (md(from) <= md(to) ? today >= md(from) && today <= md(to) : today >= md(from) || today <= md(to))) || null
}

// Days until the special's big day this season: a number before it, 0 on the day, null after.
export function daysTo(special, date = new Date()) {
  if (!special.countdown) return null
  const [m, d] = special.countdown.split('-').map(Number)
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = new Date(date.getFullYear(), m - 1, d)
  const n = Math.round((day - today) / 86400000)
  return n >= 0 && n <= 40 ? n : null
}
