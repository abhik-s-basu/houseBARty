// Every drink lives in the catalog: src/data/catalog/drinks.json
// (see src/data/catalog/README.md for the fields and how to add one).
// This file just loads it, plus the flavour axes and crew sizes the UI uses.
import catalog from './catalog/drinks.json' with { type: 'json' }

export const DRINKS = catalog.drinks

// Shelves on the home page, in order. Desi drinks sit on the shelf named by their `shelf`
// field, every other drink on the shelf named by its category (see shelfOf).
//   word, hint: the big word and the small label on the picker tile (Hindi words for the desi counters)
//   color: the tile's fill colour when picked
//   fan: three drinks drawn on the picker tile, picked for different glasses and colours
export const SHELVES = [
  { id: 'chaat', hint: 'Chaat counter', desi: true, word: 'चाट', title: 'Chaat counter', color: '#C7E23C',
    sub: 'Imli, jeera, kala namak and chaat masala. Your favourite street-food stall, in a glass.',
    fan: ['shikanji-gnt', 'masala-rum-cola', 'imli-whisky-sour'] },
  { id: 'phal', hint: 'Phalwala', desi: true, word: 'फल', title: 'Phalwala', color: '#FFB627',
    sub: 'Jamun, kokum, aam, anar and nariyal. Whatever the fruit cart has this week.',
    fan: ['aam-panna-mojito', 'minty-jamun-limonata', 'kokum-coconut-daiquiri'] },
  { id: 'mirchi', hint: 'Mirchi mode', desi: true, word: 'मिर्ची', title: 'Mirchi mode', color: '#FF5A36',
    sub: 'Green chilli, chilli salt and hot sauce. For the friend who asks for extra hari chutney.',
    fan: ['mast-guava-mary', 'amrood-mirchi-margarita', 'mango-picante'] },
  { id: 'bagicha', hint: 'Garden & jaadu', desi: true, word: 'बगीचा', title: 'Garden & jaadu', color: '#1FBF75',
    sub: 'Curry leaf, pudina and honey, plus the gins that change colour when the tonic goes in.',
    fan: ['aparajita-gnt', 'coconut-curry-leaf-gimlet', 'meghalaya-gin-julep'] },
  { id: 'mithai', hint: 'Chai & mithai', desi: true, word: 'मिठाई', title: 'Chai & mithai', color: '#FF7AB6',
    sub: 'Chai, filter kaapi, paan, thandai and gulab. The after-dinner round.',
    fan: ['chai-old-fashioned', 'gulab-gin-sour', 'thandai-white-russian'] },
  { id: 'classic', hint: 'India edition', word: 'Classics', title: 'Classics, India edition', color: '#C7E23C',
    sub: 'The ones everyone knows, with swaps for the bottles you can’t find here.',
    fan: ['mojito', 'margarita', 'negroni'] },
  { id: 'mule', hint: 'Ginger beer club', word: 'Mules', title: 'The mule club', color: '#F0D9A0',
    sub: 'Any spirit, lime and a good ginger beer. The easiest crowd-pleaser there is.',
    fan: ['dark-n-stormy', 'moscow-mule', 'christmas-whisky-mule'] },
  { id: 'winter', hint: 'Served hot', word: 'Winter', title: 'Winter warmers', color: '#FFB627',
    sub: 'Hot toddies, mulled wine and spiked hot chocolate for a December night.',
    fan: ['mulled-wine', 'irish-coffee', 'hot-toddy'] },
  { id: 'zero', hint: 'No alcohol', word: 'Zero-proof', title: 'Zero-proof, full flavour', color: '#8EE3C0',
    sub: 'For the friend who isn’t drinking tonight. Nobody gets a sad nimbu soda.',
    fan: ['kiwi-anar-fizz', 'cherry-teeny', 'virgin-cranberry-mule'] },
  { id: 'call', hint: 'Quick pours', word: 'Highballs', title: 'Quick pours', color: '#47C6FF',
    sub: 'One spirit, one mixer, lots of ice. What most house parties actually run on.',
    fan: ['rum-and-cola', 'mirchi-gnt', 'vodka-lime-soda'] },
]

export const shelfOf = (d) => (d.category === 'desi' ? d.shelf : d.category)

export const FLAVOR_AXES = [
  { key: 'sweet', label: 'Sweet', vibe: 'Meetha', color: '#FF7AB6' },
  { key: 'sour', label: 'Sour', vibe: 'Khatta', color: '#C7E23C' },
  { key: 'spicy', label: 'Masala', vibe: 'Teekha', color: '#FF5A36' },
  { key: 'fruity', label: 'Fruity', vibe: 'Fruity', color: '#FFB627' },
  { key: 'fizzy', label: 'Fizzy', vibe: 'Bubbly', color: '#47C6FF' },
  { key: 'strong', label: 'Spirit-forward', vibe: 'Strong', color: '#8E5BFF' },
]

export const CREW = [
  { id: 'duo', label: '1–2', serves: 2, note: 'Date night or a quiet one' },
  { id: 'squad', label: '3–4', serves: 4, note: 'The core group' },
  { id: 'gang', label: '5–6', serves: 6, note: 'A proper get-together' },
  { id: 'party', label: '8–10', serves: 10, note: 'Full house' },
]
