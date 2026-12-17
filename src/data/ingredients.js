import ingredients from './catalog/ingredients.json' with { type: 'json' }
import prep from './catalog/prep.json' with { type: 'json' }

// Where you can actually get things in Delhi / Mumbai / Bangalore.
// qc      = quick-commerce apps (Blinkit, Zepto, Swiggy Instamart): mixers, juice, fruit, herbs, ice
// liquor  = licensed liquor shop (quick-commerce apps do not sell alcohol)
// online  = Amazon.in / BigBasket / Flipkart, a day or two away
// kitchen = already in most Indian kitchens, or made at home
export const WHERE = {
  qc: { label: 'Blinkit / Zepto / Instamart', short: 'Quick app', color: '#FFB627' },
  liquor: { label: 'Liquor shop', short: 'Liquor shop', color: '#FF3D8B' },
  online: { label: 'Amazon / BigBasket', short: 'Order ahead', color: '#3A5BFF' },
  kitchen: { label: 'Your kitchen', short: 'Kitchen', color: '#1FBF75' },
}

// Every ingredient, with where to buy it, lives in the catalog: src/data/catalog/ingredients.json
// Fields: name, where, color; optional spirit (family), alt (stand-in ids, '__kitchen' = always
// available), optional (a garnish that never blocks a drink), note, swap

export const INGREDIENTS = ingredients.ingredients
export const AVAILABILITY_CHECKED = ingredients.availabilityChecked

// Spirit families: filters, the planner, and craft tips
export const SPIRITS = [
  { key: 'vodka', label: 'Vodka', tip: 'A flavoured vodka (mango, green apple, jamun) works great in the desi drinks.' },
  { key: 'gin', label: 'Gin', tip: 'A pink or flavoured gin, with a flavoured tonic, makes the gin drinks even better.' },
  { key: 'rum', label: 'Rum', tip: 'Dark rum for colas and punches, white rum for mojitos and coolers.' },
  { key: 'whisky', label: 'Whisky', tip: 'A smooth blended whisky is all you need. Save the single malt for sipping.' },
  { key: 'tequila', label: 'Tequila', tip: 'A silver (blanco) tequila mixes best. Vodka works if tequila is too pricey.' },
  { key: 'wine', label: 'Wine', tip: 'An everyday red is perfect for sangria and mulled wine. Don’t open the good bottle. For mimosas, an Indian brut does the job.' },
  { key: 'feni', label: 'Feni', tip: 'Cashew feni is sharp on its own. Cranberry and orange tame it completely.' },
]

// What the planner asks about, in the order it asks
export const BAR_SPIRITS = ['vodka', 'gin', 'whiteRum', 'darkRum', 'coconutRum', 'whisky', 'tequila', 'redWine', 'sparklingWine', 'feni', 'coffeeLiqueur', 'orangeLiqueur', 'bitterAperitif', 'vermouth']
export const BAR_MIXERS = [
  'soda', 'tonic', 'grapefruitTonic', 'cola', 'lemonSoda', 'gingerAle', 'gingerBeer', 'lime', 'mint', 'ice',
  'orangeJuice', 'guava', 'mangoJuice', 'pineappleJuice', 'cranberry', 'appleJuice', 'pomegranate', 'coconutWater', 'watermelon',
  'jamunSyrup', 'kalaKhatta', 'kokum', 'roseSyrup', 'aamPanna', 'jaljeera', 'thandai',
  'imli', 'coconutCream', 'greenChilli', 'ginger', 'paan', 'gulkand', 'apple', 'orange',
  'basil', 'curryLeaves', 'cucumber', 'kiwi', 'anar', 'cream', 'fullCreamMilk', 'darkChocolate',
]

// Things to make before guests arrive (src/data/catalog/prep.json)
export const PREP = prep.prep
