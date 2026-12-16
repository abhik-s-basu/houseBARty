// Where you can actually get things in Delhi / Mumbai / Bangalore.
// qc      = quick-commerce apps (Blinkit, Zepto, Swiggy Instamart): mixers, juice, fruit, herbs, ice
// liquor  = licensed liquor shop (quick-commerce apps do not sell spirits)
// online  = Amazon.in / BigBasket / Flipkart, a day or two away
// kitchen = already in most Indian kitchens, or made at home
export const WHERE = {
  qc: { label: 'Blinkit / Zepto / Instamart', short: 'Quick app', color: '#FFB627' },
  liquor: { label: 'Liquor shop', short: 'Liquor shop', color: '#FF3D8B' },
  online: { label: 'Amazon / BigBasket', short: 'Order ahead', color: '#3A5BFF' },
  kitchen: { label: 'Your kitchen', short: 'Kitchen', color: '#1FBF75' },
}

export const INGREDIENTS = {
  // spirits
  gin: {
    name: 'Gin', where: 'liquor', color: '#E3F3F1', spirit: true,
    note: 'Indian craft gins mix beautifully: Greater Than (about ₹1,450–1,950), Jaisalmer, Stranger & Sons. Blue Riband if you are on a budget.',
    zero: 'Leave it out and add the same amount of tonic or soda.',
  },
  vodka: {
    name: 'Vodka', where: 'liquor', color: '#EEF3F8', spirit: true,
    note: 'Magic Moments, Smirnoff or Romanov. Nobody can tell the difference once it is mixed.',
    zero: 'Leave it out and add the same amount of chilled soda.',
  },
  whiteRum: {
    name: 'White rum', where: 'liquor', color: '#F3F1E6', spirit: true,
    note: 'Bacardi Carta Blanca is in every liquor shop.',
    zero: 'Leave it out and add the same amount of Sprite or soda.',
  },
  oldMonk: {
    name: 'Old Monk', where: 'liquor', color: '#5A2A12', spirit: true,
    note: 'The XXX Rum, 7 year. The national house-party rum.',
    zero: 'Leave it out, add extra cola and 2 drops of vanilla essence.',
  },
  whisky: {
    name: 'Whisky', where: 'liquor', color: '#C47A2C', spirit: true,
    note: 'Any blend you like. Amrut or Paul John if you are showing off.',
    zero: 'Swap for strong, cold black tea.',
  },
  tequila: {
    name: 'Tequila', where: 'liquor', color: '#F3EFD0', spirit: true,
    note: 'Camino Real or Jose Cuervo. Tequila costs more in India, so vodka is a fine stand-in.',
    swap: 'Vodka',
    zero: 'Leave it out and add soda with an extra squeeze of lime.',
  },
  campari: {
    name: 'Campari', where: 'liquor', color: '#C4122F', spirit: true,
    note: 'Stocked in most big liquor shops in all three cities.',
    zero: 'Swap for 30 ml cranberry or anar juice.',
  },
  vermouth: {
    name: 'Sweet vermouth', where: 'liquor', color: '#7A1B1B', spirit: true,
    note: 'Martini Rosso. Keep it in the fridge after opening.',
    zero: 'Swap for 30 ml grape juice.',
  },
  coffeeLiqueur: {
    name: 'Coffee liqueur', where: 'liquor', color: '#3A1F12', spirit: true,
    note: 'Kahlúa, at bigger liquor shops.',
    swap: '1 tsp instant coffee dissolved in 15 ml sugar syrup',
    zero: '1 tsp instant coffee dissolved in 15 ml sugar syrup.',
  },
  orangeLiqueur: {
    name: 'Triple sec', where: 'liquor', color: '#F6C14B', spirit: true,
    note: 'Hard to find and pricey in India.',
    swap: 'Fresh orange juice plus a dash of sugar syrup',
    zero: 'Fresh orange juice plus a dash of sugar syrup.',
  },

  // mixers and syrups
  jamunSyrup: {
    name: 'Jamun syrup', where: 'online', color: '#5B1466',
    note: 'Monin Spiced Jamun, about ₹1,000 a litre on Amazon. Instamart lists it too.',
    swap: 'Kala khatta syrup, or in June–July blend 6 seeded fresh jamuns with 1 tbsp sugar',
  },
  kalaKhatta: {
    name: 'Kala khatta syrup', where: 'qc', color: '#3D0F4C',
    note: 'Mapro, Rasna or any local sherbet brand.',
    swap: 'Jamun syrup',
  },
  aamPanna: {
    name: 'Aam panna', where: 'qc', color: '#D3DB62',
    note: 'Paper Boat or Dabur, ready to drink.',
    swap: 'Homemade (see prep)',
  },
  kokum: {
    name: 'Kokum syrup', where: 'online', color: '#A3124F',
    note: 'Manama kokum syrup is about ₹160 for 750 ml. Any Mumbai kirana stocks kokum agal.',
    swap: 'Soak 8 dried kokum in 1 cup hot water with 3 tbsp sugar for an hour, then strain',
  },
  guava: { name: 'Guava juice', where: 'qc', color: '#F5A3A0', note: 'Real, B Natural or Paper Boat.' },
  thandai: {
    name: 'Thandai', where: 'qc', color: '#F1DDB6',
    note: "Guruji or Haldiram's thandai syrup, mixed 1 part to 3 parts cold milk.",
  },
  tonic: { name: 'Tonic water', where: 'qc', color: '#F4FBEF', note: "Schweppes, Jimmy's or Sepoy & Co." },
  soda: { name: 'Soda', where: 'qc', color: '#F2F9FD', note: 'Kinley or Bisleri.' },
  cola: { name: 'Cola', where: 'qc', color: '#3B1A0C', note: 'Thums Up if you want the extra kick of fizz.' },
  lime: { name: 'Lime juice', where: 'qc', color: '#EEF5B8', note: 'One nimbu gives about 20 ml.' },
  orangeJuice: { name: 'Orange juice', where: 'qc', color: '#FFB547', note: 'Fresh kinnow or malta is best.' },
  watermelon: { name: 'Watermelon juice', where: 'qc', color: '#FF5A6E', note: 'Blend fresh cubes (see prep).' },
  imli: {
    name: 'Imli concentrate', where: 'qc', color: '#6B3415',
    note: 'Tamicon or any tamarind paste, loosened with a little water.',
  },
  milk: { name: 'Cold milk', where: 'kitchen', color: '#FFFDF6' },
  sugarSyrup: { name: 'Sugar syrup', where: 'kitchen', color: '#FFF6E0', note: 'Takes 5 minutes (see prep).' },
  jaggerySyrup: { name: 'Gur syrup', where: 'kitchen', color: '#B87333', note: 'Jaggery melted in hot water (see prep).' },
  chaiSyrup: { name: 'Masala chai syrup', where: 'kitchen', color: '#8B4B1F', note: 'Homemade (see prep). The cloves do the job of bitters.' },

  // fresh, dry and garnish
  mint: { name: 'Pudina leaves', where: 'qc', color: '#2FA84F' },
  greenChilli: { name: 'Green chilli', where: 'qc', color: '#3BAA3B' },
  paan: { name: 'Paan leaves', where: 'qc', color: '#4C9A2A', note: 'From your paanwala, or the puja aisle on quick-commerce apps.' },
  gulkand: { name: 'Gulkand', where: 'qc', color: '#C2185B', note: 'Hamdard or Patanjali, or your local mithaiwala.' },
  saunf: { name: 'Saunf', where: 'kitchen', color: '#9DB86B' },
  blackSalt: { name: 'Kala namak', where: 'kitchen', color: '#B9A3A8' },
  chaatMasala: { name: 'Chaat masala', where: 'kitchen', color: '#B5653A' },
  roastedJeera: { name: 'Roasted jeera powder', where: 'kitchen', color: '#7B5B3A', note: 'See prep.' },
  chilliSalt: { name: 'Chilli salt', where: 'kitchen', color: '#E0523A', note: 'See prep.' },
  salt: { name: 'Salt', where: 'kitchen', color: '#FFFFFF' },
  limeWheel: { name: 'Lime wheel', where: 'qc', color: '#B7D84B' },
  orangePeel: { name: 'Orange peel', where: 'qc', color: '#FF9A1F' },
  rawMango: { name: 'Raw mango slice', where: 'qc', color: '#B5D35A' },
  guavaSlice: { name: 'Guava slice', where: 'qc', color: '#F28A8A' },
  pistaRose: { name: 'Crushed pista and rose petals', where: 'qc', color: '#E25C8A' },
  cinnamon: { name: 'Cinnamon stick', where: 'kitchen', color: '#8B4A23' },
  ice: { name: 'Ice', where: 'qc', color: '#FFFFFF', note: 'Bagged ice is on Blinkit, Zepto and Instamart.' },
}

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
}
