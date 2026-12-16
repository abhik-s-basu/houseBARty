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

// Ingredient fields
//   spirit:   the spirit family it counts as in filters and the party planner
//   alt:      other ingredient ids that can stand in for it (used by the planner)
//   optional: a garnish. Nice to have, never blocks a drink
export const INGREDIENTS = {
  // spirits
  gin: {
    name: 'Gin', where: 'liquor', color: '#E3F3F1', spirit: 'gin',
    note: 'Any London dry or Indian craft gin. A pink or flavoured gin can make it even more fun.',
  },
  vodka: {
    name: 'Vodka', where: 'liquor', color: '#EEF3F8', spirit: 'vodka',
    note: 'Any vodka. Nobody can tell the difference once it is mixed.',
  },
  whiteRum: {
    name: 'White rum', where: 'liquor', color: '#F3F1E6', spirit: 'rum', alt: ['darkRum'],
    note: 'Any white rum.',
  },
  darkRum: {
    name: 'Dark rum', where: 'liquor', color: '#5A2A12', spirit: 'rum',
    note: 'The classic Indian dark rum is what this was made for.',
  },
  whisky: {
    name: 'Whisky', where: 'liquor', color: '#C47A2C', spirit: 'whisky',
    note: 'A smooth blended whisky. Save the single malt for sipping.',
  },
  tequila: {
    name: 'Tequila', where: 'liquor', color: '#F3EFD0', spirit: 'tequila', alt: ['vodka'],
    note: 'A silver (blanco) tequila is best for mixing. It costs more in India, so vodka is a fine stand-in.',
    swap: 'Vodka',
  },
  redWine: {
    name: 'Red wine', where: 'liquor', color: '#7B1730', spirit: 'wine',
    note: 'An everyday Indian red. No need for anything fancy.',
  },
  bitterAperitif: {
    name: 'Red bitter aperitif', where: 'liquor', color: '#C4122F',
    note: 'The bright red Italian bitter. Bigger liquor shops stock it.',
  },
  vermouth: {
    name: 'Sweet red vermouth', where: 'liquor', color: '#7A1B1B',
    note: 'Keep it in the fridge after opening.',
  },
  coffeeLiqueur: {
    name: 'Coffee liqueur', where: 'liquor', color: '#3A1F12', alt: ['__kitchen'],
    note: 'At bigger liquor shops.',
    swap: '1 tsp instant coffee dissolved in 15 ml sugar syrup',
  },
  orangeLiqueur: {
    name: 'Triple sec', where: 'liquor', color: '#F6C14B', alt: ['orangeJuice'],
    note: 'Hard to find and pricey in India.',
    swap: 'Fresh orange juice plus a dash of sugar syrup',
  },

  // mixers and syrups
  jamunSyrup: {
    name: 'Jamun syrup', where: 'online', color: '#5B1466', alt: ['kalaKhatta'],
    note: 'Sold as spiced jamun or kala jamun syrup, about ₹1,000 a litre online. Some quick-commerce apps list it.',
    swap: 'Kala khatta syrup, or in June–July blend 6 seeded fresh jamuns with 1 tbsp sugar',
  },
  kalaKhatta: {
    name: 'Kala khatta syrup', where: 'qc', color: '#3D0F4C', alt: ['jamunSyrup'],
    note: 'Any kala khatta sherbet.',
    swap: 'Jamun syrup',
  },
  aamPanna: {
    name: 'Aam panna', where: 'qc', color: '#D3DB62',
    note: 'Ready-to-drink cartons or bottles are fine.',
    swap: 'Homemade (see prep)',
  },
  kokum: {
    name: 'Kokum syrup', where: 'online', color: '#A3124F',
    note: 'About ₹160 for 750 ml. Any Mumbai kirana stocks kokum agal.',
    swap: 'Soak 8 dried kokum in 1 cup hot water with 3 tbsp sugar for an hour, then strain',
  },
  roseSyrup: { name: 'Rose sherbet', where: 'qc', color: '#D81B60', note: 'The red rose sherbet every Indian fridge has in summer.' },
  jaljeera: { name: 'Jaljeera powder', where: 'qc', color: '#6E7B2F', note: 'Any jaljeera masala sachet or jar.' },
  guava: { name: 'Guava juice', where: 'qc', color: '#F5A3A0', note: 'Any packaged guava juice.' },
  mangoJuice: { name: 'Mango juice', where: 'qc', color: '#FFB000', note: 'Any thick mango drink or pulp.' },
  pineappleJuice: { name: 'Pineapple juice', where: 'qc', color: '#F7D85A', note: 'Any packaged pineapple juice.' },
  cranberry: {
    name: 'Cranberry juice', where: 'online', color: '#B5173F',
    note: 'Bigger stores and online.', swap: 'Jamun syrup with a splash of anar juice',
  },
  coconutWater: { name: 'Nariyal paani', where: 'qc', color: '#F1F6E9', note: 'Fresh from the nariyalwala, or packaged.' },
  coconutCream: { name: 'Coconut milk', where: 'qc', color: '#FBF7EE', note: 'The thick kind in a carton or tin.' },
  thandai: {
    name: 'Thandai', where: 'qc', color: '#F1DDB6',
    note: 'Thandai syrup mixed 1 part to 3 parts cold milk.',
  },
  tonic: {
    name: 'Tonic water', where: 'qc', color: '#F4FBEF',
    note: 'A flavoured tonic (ginger, cucumber or elderflower) can make it even better.',
  },
  soda: { name: 'Soda', where: 'qc', color: '#F2F9FD' },
  cola: { name: 'Cola', where: 'qc', color: '#3B1A0C' },
  lemonSoda: { name: 'Lemon-lime soda', where: 'qc', color: '#EAF7D4', alt: ['soda'], note: 'The clear, sweet lemony fizz.' },
  gingerAle: { name: 'Ginger ale', where: 'qc', color: '#F0D9A0', note: 'A ginger beer is even better if you find one.' },
  lime: { name: 'Lime juice', where: 'qc', color: '#EEF5B8', note: 'One nimbu gives about 20 ml.' },
  orangeJuice: { name: 'Orange juice', where: 'qc', color: '#FFB547', note: 'Fresh kinnow or malta is best.' },
  watermelon: { name: 'Watermelon juice', where: 'qc', color: '#FF5A6E', note: 'Blend fresh cubes (see prep).' },
  imli: { name: 'Imli concentrate', where: 'qc', color: '#6B3415', note: 'Any tamarind paste, loosened with a little water.' },
  milk: { name: 'Cold milk', where: 'kitchen', color: '#FFFDF6' },
  sugarSyrup: { name: 'Sugar syrup', where: 'kitchen', color: '#FFF6E0', note: 'Takes 5 minutes (see prep).' },
  jaggerySyrup: { name: 'Gur syrup', where: 'kitchen', color: '#B87333', note: 'Jaggery melted in hot water (see prep).' },
  chaiSyrup: { name: 'Masala chai syrup', where: 'kitchen', color: '#8B4B1F', note: 'Homemade (see prep). The cloves do the job of bitters.' },
  decoction: { name: 'Filter coffee decoction', where: 'kitchen', color: '#2B140A', note: 'Strong South Indian decoction, cooled (see prep).' },
  eggWhite: { name: 'Egg white', where: 'kitchen', color: '#FFFDF2', note: 'Gives the silky foam. Leave it out if you like; the drink still works.' },

  // fresh, dry and garnish
  mint: { name: 'Pudina leaves', where: 'qc', color: '#2FA84F' },
  greenChilli: { name: 'Green chilli', where: 'qc', color: '#3BAA3B' },
  ginger: { name: 'Fresh ginger', where: 'qc', color: '#E3C48A' },
  apple: { name: 'Apple', where: 'qc', color: '#E8424F' },
  orange: { name: 'Orange', where: 'qc', color: '#FF9A1F' },
  paan: { name: 'Paan leaves', where: 'qc', color: '#4C9A2A', note: 'From your paanwala, or the puja aisle on quick-commerce apps.' },
  gulkand: { name: 'Gulkand', where: 'qc', color: '#C2185B', note: 'From a mithai shop or quick-commerce app.' },
  saunf: { name: 'Saunf', where: 'kitchen', color: '#9DB86B' },
  blackSalt: { name: 'Kala namak', where: 'kitchen', color: '#B9A3A8' },
  chaatMasala: { name: 'Chaat masala', where: 'kitchen', color: '#B5653A' },
  roastedJeera: { name: 'Roasted jeera powder', where: 'kitchen', color: '#7B5B3A', note: 'See prep.' },
  chilliSalt: { name: 'Chilli salt', where: 'kitchen', color: '#E0523A', note: 'See prep.' },
  salt: { name: 'Salt', where: 'kitchen', color: '#FFFFFF' },
  cinnamon: { name: 'Cinnamon stick', where: 'kitchen', color: '#8B4A23', optional: true },
  limeWheel: { name: 'Lime wheel', where: 'qc', color: '#B7D84B', optional: true },
  orangePeel: { name: 'Orange peel', where: 'qc', color: '#FF9A1F', optional: true },
  rawMango: { name: 'Raw mango slice', where: 'qc', color: '#B5D35A', optional: true },
  guavaSlice: { name: 'Guava slice', where: 'qc', color: '#F28A8A', optional: true },
  pineappleWedge: { name: 'Pineapple wedge', where: 'qc', color: '#F7D85A', optional: true },
  pistaRose: { name: 'Crushed pista and rose petals', where: 'qc', color: '#E25C8A', optional: true },
  coffeeBeans: { name: 'Coffee beans', where: 'kitchen', color: '#3A1F12', optional: true },
  ice: { name: 'Ice', where: 'qc', color: '#FFFFFF', note: 'Bagged ice is on every quick-commerce app.' },
}

// Spirit families: filters, the planner, and craft tips
export const SPIRITS = [
  { key: 'vodka', label: 'Vodka', tip: 'A flavoured vodka (mango, green apple, jamun) works great in the desi drinks.' },
  { key: 'gin', label: 'Gin', tip: 'A pink or flavoured gin, with a flavoured tonic, makes the gin drinks even better.' },
  { key: 'rum', label: 'Rum', tip: 'Dark rum for colas and punches, white rum for mojitos and coolers.' },
  { key: 'whisky', label: 'Whisky', tip: 'A smooth blended whisky is all you need. Save the single malt for sipping.' },
  { key: 'tequila', label: 'Tequila', tip: 'A silver (blanco) tequila mixes best. Vodka works if tequila is too pricey.' },
  { key: 'wine', label: 'Wine', tip: 'An everyday red is perfect for sangria. Don’t open the good bottle.' },
]

// What the planner asks about, in the order it asks
export const BAR_SPIRITS = ['vodka', 'gin', 'whiteRum', 'darkRum', 'whisky', 'tequila', 'redWine', 'coffeeLiqueur', 'orangeLiqueur', 'bitterAperitif', 'vermouth']
export const BAR_MIXERS = [
  'soda', 'tonic', 'cola', 'lemonSoda', 'gingerAle', 'lime', 'mint', 'ice',
  'orangeJuice', 'guava', 'mangoJuice', 'pineappleJuice', 'cranberry', 'coconutWater', 'watermelon',
  'jamunSyrup', 'kalaKhatta', 'kokum', 'roseSyrup', 'aamPanna', 'jaljeera', 'thandai',
  'imli', 'coconutCream', 'greenChilli', 'ginger', 'paan', 'gulkand', 'apple', 'orange',
]

// Things to make before guests arrive
export const PREP = {
  sugarSyrup: {
    name: 'Sugar syrup', time: '5 min',
    how: 'Stir 1 cup sugar into 1 cup hot water until it turns clear. Cool it. Keeps 2 weeks in the fridge.',
  },
  chaiSyrup: {
    name: 'Masala chai syrup', time: '10 min',
    how: 'Simmer 1 cup water with 2 tsp chai patti, 4 elaichi, 3 laung and an inch of ginger for 5 minutes. Stir in ½ cup sugar, strain and cool.',
  },
  jaggerySyrup: {
    name: 'Gur syrup', time: '5 min',
    how: 'Melt ½ cup grated jaggery in ½ cup hot water. Strain out any grit.',
  },
  roastedJeera: {
    name: 'Roasted jeera', time: '5 min',
    how: 'Dry-roast 2 tbsp jeera on a tawa until it smells nutty, then crush it in a mortar.',
  },
  chilliSalt: {
    name: 'Chilli salt', time: '2 min',
    how: 'Mix 2 tbsp salt, 1 tsp red chilli powder and ½ tsp chaat masala on a flat plate.',
  },
  chillGlasses: {
    name: 'Chill the glasses', time: '20 min',
    how: 'Put the glasses in the freezer 20 minutes before you pour.',
  },
  watermelonJuice: {
    name: 'Watermelon juice', time: '10 min',
    how: 'Blend watermelon cubes for 20 seconds and strain through a chai strainer. 1 kg of watermelon gives about 500 ml.',
  },
  aamPanna: {
    name: 'Homemade aam panna', time: '25 min',
    how: 'Pressure-cook 2 raw mangoes for 2 whistles. Scoop the pulp and blend with ½ cup sugar, 1 tsp roasted jeera, ½ tsp kala namak and 2 cups water.',
  },
  thandaiMix: {
    name: 'Thandai milk', time: '2 min',
    how: 'Mix 1 part thandai syrup with 3 parts chilled milk. Keep it in the fridge until you pour.',
  },
  saltRim: {
    name: 'Rim plate', time: '2 min',
    how: 'Spread the salt or masala on a flat plate, and keep a lime wedge next to it to wet the rims.',
  },
  decoction: {
    name: 'Coffee decoction', time: '15 min',
    how: 'Brew a strong decoction in a filter (or mix 2 tsp instant coffee in 60 ml hot water). Let it cool completely in the fridge.',
  },
  sangriaSoak: {
    name: 'Soak the fruit', time: '2 hours',
    how: 'Chop an apple and an orange into the jug with the wine, orange juice and cinnamon. Leave it in the fridge for at least 2 hours.',
  },
  gingerSyrup: {
    name: 'Ginger juice', time: '5 min',
    how: 'Grate a thumb of ginger and squeeze the pulp through a cloth or strainer. A thumb gives about 15 ml.',
  },
}
