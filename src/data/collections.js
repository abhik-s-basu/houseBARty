// Seasonal landing pages, served at /<id>/. Each one is the normal home page with its own
// headline, featured glass, a shelf of picks and a few hosting tips, followed by the full menu.
// scripts/prerender.mjs builds the static page (title, description, structured data) for each.
//
// h1 and lede show in the hero, so keep the h1 short (it's set very large).
// tips are shown on the page and also become FAQ structured data, so keep them true and practical.
//
// live: false keeps a page out of everything (app, build, sitemap, footer, llms.txt); its address
// then returns 404. Flip it to true to publish.

const ALL = [
  {
    id: 'christmas-cocktails',
    live: false,
    linkText: 'Christmas cocktails',
    title: 'Christmas cocktails with Indian ingredients | houseBARty',
    description: 'Christmas cocktails you can make in India: a chai Old Fashioned, masala sangria, a thandai White Russian and a rum punch for the whole crowd, with a shopping list.',
    h1: 'Christmas cocktails, the desi way',
    lede: 'Chai, cinnamon, rum and jugs you can make before anyone arrives. Drinks for a December house party, from a quick-commerce order and one trip to the liquor shop.',
    featured: 'chai-old-fashioned',
    picksTitle: 'Ten drinks for Christmas',
    picksSub: 'Warm spices, a bit of rum and a couple of jugs. Tap any glass for the recipe, scaled for your crew.',
    drinks: [
      'chai-old-fashioned',
      'masala-sangria',
      'thandai-white-russian',
      'pineapple-ginger-rum-punch',
      'filter-kaapi-espresso-martini',
      'imli-whisky-sour',
      'gulab-gin-sour',
      'masala-rum-cola',
      'negroni',
      'whisky-ginger',
    ],
    tipsTitle: 'Before you host',
    tips: [
      {
        q: 'Which drinks can I make before guests arrive?',
        a: 'The masala sangria, pineapple ginger rum punch, thandai White Russian and chai Old Fashioned all batch well. Mix them a few hours ahead and keep them in the fridge. Add ice as you pour.',
      },
      {
        q: 'Something for the whisky drinkers?',
        a: 'The Masala Chai Old Fashioned tastes like a 4pm cutting chai, the Imli Gur Whisky Sour is sweet, sour and smoky, and a Whisky Ginger takes a minute.',
      },
      {
        q: 'Do I need Angostura bitters?',
        a: 'No. None of these recipes need it. The chai syrup’s laung and elaichi, a pinch of kala namak, or an orange peel do the same job.',
      },
      {
        q: 'How much do I buy?',
        a: 'Pick a drink, set the crew size and the recipe lists every quantity, ice included. For a whole menu, the party planner writes one shopping list you can send to the group.',
      },
    ],
  },
  {
    id: 'new-year-party-drinks',
    live: false,
    linkText: 'New Year’s Eve drinks',
    title: 'New Year’s Eve party drinks for a crowd | houseBARty',
    description: 'New Year’s Eve drinks for 10 from one quick-commerce order and one liquor-shop trip: jugs, slushes and a midnight fizz, with quantities and a shopping list.',
    h1: 'Drinks for New Year’s Eve',
    lede: 'Jugs and slushes you can make in the afternoon, a fizz for midnight and something to wake the room up at 11pm. From one quick-commerce order and one trip to the liquor shop.',
    featured: 'minty-jamun-limonata',
    picksTitle: 'Ten drinks for the 31st',
    picksSub: 'Mostly jugs and slushes, so you spend midnight with your friends, not behind the counter.',
    drinks: [
      'minty-jamun-limonata',
      'kala-khatta-slush',
      'kokum-gin-fizz',
      'jaljeera-gin-fizz',
      'pineapple-ginger-rum-punch',
      'masala-sangria',
      'amrood-mirchi-margarita',
      'cosmopolitan',
      'desi-paloma',
      'filter-kaapi-espresso-martini',
    ],
    tipsTitle: 'Before you host',
    tips: [
      {
        q: 'How much do I buy for 10 people?',
        a: 'Set the crew to 8–10 and each recipe lists every quantity for a round, ice included. The party planner can plan several rounds and a whole menu in one shopping list.',
      },
      {
        q: 'Which ones can I make in the afternoon?',
        a: 'The Minty Jamun Limonata, Kala Khatta Vodka Slush, Kokum Gin Fizz, rum punch and sangria all batch well. Keep soda and tonic out of the jug and add them glass by glass so they stay fizzy.',
      },
      {
        q: 'How much ice do I need?',
        a: 'More than you think. The recipes plan about 300 g a drink, so a round for 10 is around 3 kg. Order it last so it arrives frozen.',
      },
      {
        q: 'Getting everyone home',
        a: 'Book the cab before the second round, and keep nimbu paani and soda on the table all night.',
      },
    ],
  },
]

// Only published pages. Everything else in the site reads this list, never ALL.
export const COLLECTIONS = ALL.filter((c) => c.live)

export const collectionFromPath = (pathname) => COLLECTIONS.find((c) => pathname.replace(/\/+$/, '') === `/${c.id}`) || null
