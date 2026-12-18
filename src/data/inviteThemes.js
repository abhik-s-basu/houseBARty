// Invite card designs the host picks from when making a party. The ids are checked on the server
// (THEMES in src/lib/partyRules.js); the look lives in styles.css under .th-<id>, and the drawings
// in src/components/ThemeDeco.jsx. A design is used on the share card, the guest's invite page,
// the "you're coming" ticket and the link preview (public/og/invite-<id>.jpg, from npm run og).
import { THEMES } from '../lib/partyRules.js'
import { occasionSticker } from '../lib/party.js'

export const INVITE_THEMES = {
  house: {
    label: 'houseBARty', note: 'Our pink-and-purple party look', group: 'any',
    picks: ['minty-jamun-limonata', 'kala-khatta-slush', 'aam-panna-mojito'],
    confetti: ['#FFB627', '#FF3D8B', '#1FBF75', '#3A5BFF', '#C7E23C'],
  },
  christmas: {
    label: 'Christmas', note: 'Red ribbon, gold bow, snow', group: 'season', sticker: 'Merry Christmas!',
    picks: ['plum-cake-old-fashioned', 'poinsettia', 'hot-buttered-rum'],
    confetti: ['#D7263D', '#12603E', '#FFC94A', '#FFFFFF'], snow: true,
  },
  newyear: {
    label: 'New Year’s Eve', note: 'Midnight blue, gold, fireworks', group: 'season', sticker: 'Happy New Year!',
    picks: ['mimosa', 'filter-kaapi-espresso-martini', 'cosmopolitan'],
    confetti: ['#F5C542', '#FFE9A8', '#C9D2E8', '#FFFFFF'], stars: true,
  },
  birthday: {
    label: 'Birthday', note: 'Balloons and sprinkles', group: 'any', sticker: 'Happy birthday!',
    picks: ['gulab-gin-sour', 'orange-margarita-jelly-shots', 'kala-khatta-slush'],
    confetti: ['#FF3D8B', '#3A5BFF', '#FFB627', '#1FBF75', '#FFFFFF'],
  },
  disco: {
    label: 'Disco night', note: 'Neon and a mirror ball', group: 'any', sticker: 'Disco night!',
    picks: ['aparajita-gnt', 'jaadu-gnt', 'cosmopolitan'],
    confetti: ['#FF2BD6', '#00E5FF', '#B8FF3C', '#FFFFFF'], stars: true,
  },
  sundowner: {
    label: 'Sundowner', note: 'Terrace, sunset, chill', group: 'any', sticker: 'Sundowner',
    picks: ['aam-panna-mojito', 'mimosa-margarita', 'goa-mule'],
    confetti: ['#FF7A3D', '#FFB627', '#FF3D8B', '#7A2E8E'],
  },
  cocktail: {
    label: 'Cocktail hour', note: 'Black and gold, a bit fancy', group: 'any', sticker: 'Cheers!',
    picks: ['filter-kaapi-espresso-martini', 'negroni', 'chai-old-fashioned'],
    confetti: ['#E8C46A', '#FFF6DA', '#B08A3E', '#FFFFFF'], stars: true,
  },
  filmy: {
    label: 'Filmy night', note: 'Retro poster, marquee lights', group: 'any', sticker: 'Filmy night!',
    picks: ['kala-khatta-slush', 'jaadu-gnt', 'gulab-gin-sour'],
    confetti: ['#FFE14D', '#FF3D8B', '#FFFFFF', '#C7192F'],
  },
  tropical: {
    label: 'Tropical', note: 'Palm leaves, pineapple vibes', group: 'any', sticker: 'Tropical night!',
    picks: ['pina-colada', 'pineapple-ginger-rum-punch', 'aam-panna-mojito'],
    confetti: ['#FF7AA8', '#FFD23F', '#3DDC97', '#FFFFFF'],
  },
}

export const themeOf = (p) => (THEMES.includes(p?.theme) ? p.theme : 'house')
export const themeData = (p) => INVITE_THEMES[themeOf(p)]

// The festive designs come first from mid-November to early January
export const inSeason = (date = new Date()) => {
  const md = (date.getMonth() + 1) * 100 + date.getDate()
  return md >= 1115 || md <= 106
}

// A sensible first pick for a new invite, from its date and occasion
export function suggestTheme({ date = '', occasion = '' } = {}) {
  const o = occasion.toLowerCase()
  if (/christmas|xmas/.test(o)) return 'christmas'
  if (/nye|new year|naya saal/.test(o)) return 'newyear'
  if (/birthday|bday|b'day/.test(o)) return 'birthday'
  if (/disco|dance|retro/.test(o)) return 'disco'
  if (/sundowner|terrace|rooftop|sunset/.test(o)) return 'sundowner'
  const md = date ? Number(date.slice(5, 7)) * 100 + Number(date.slice(8, 10)) : 0
  if (md >= 1218 && md <= 1227) return 'christmas'
  if (md >= 1228 || (md >= 101 && md <= 102)) return 'newyear'
  return 'house'
}

// The sticker on the invite: the design's own, or one from the occasion on the house design
export const inviteSticker = (p) => themeData(p).sticker || occasionSticker(p)
