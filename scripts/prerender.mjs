// Runs after `vite build` (see `npm run build`). It writes the static files that search
// engines, AI crawlers and link previews read, without changing what people see:
//
//   dist/index.html          title, description, canonical, structured data and a plain-HTML
//                            list of every drink (crawlers that don't run JavaScript read this)
//   dist/d/<drink-id>/       the drink's own page: the full app, plus the recipe as plain HTML,
//                            Recipe structured data and its link-preview card. The app opens the
//                            drink straight away (see src/main.jsx), exactly like #<drink-id>
//   dist/404.html            the app, marked noindex, served by Netlify for unknown paths
//   dist/sitemap.xml         every page, for Google, Bing and the rest
//   dist/llms.txt            a plain-text map of the site for AI assistants
//
// The plain-HTML block sits inside #root, so React replaces it the moment the app starts.
// It only becomes visible if the app hasn't started after 4 seconds (JavaScript blocked).
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { DRINKS } from '../src/data/drinks.js'
import { INGREDIENTS, WHERE } from '../src/data/ingredients.js'
import { scaled } from '../src/lib/amounts.js'
import { COLLECTIONS } from '../src/data/collections.js'

// ---------- site address ----------
const envFile = existsSync('.env') ? readFileSync('.env', 'utf8') : ''
let SITE = process.env.VITE_SITE_URL || (envFile.match(/^VITE_SITE_URL=(.*)$/m) || [])[1] || 'https://housebarty.com/'
SITE = SITE.trim()
if (!SITE.endsWith('/')) SITE += '/'
const ORIGIN = SITE.replace(/\/$/, '')
const TODAY = new Date().toISOString().slice(0, 10)

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
// JSON inside <script type="application/ld+json">: stop "</script>" from closing the tag early
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`

const SHELVES = [
  ['desi', 'Desi house-party hits', 'Built from things you can buy at a kirana, a quick-commerce app and a liquor shop.'],
  ['classic', 'Classics, India edition', 'The ones everyone knows, with swaps for the bottles you can’t find here.'],
  ['call', 'Quick pours', 'One spirit, one mixer, lots of ice. What most house parties actually run on.'],
]
const drinkUrl = (d) => `${SITE}d/${d.id}/`
const spiritOf = (d) => INGREDIENTS[d.ingredients.find(([id]) => INGREDIENTS[id].spirit)?.[0]]?.name

// ---------- the app shell from vite build ----------
const shell = readFileSync('dist/index.html', 'utf8')

// Built pages live at /d/<id>/, so turn the shell's ./relative links into root links
const rooted = (html) => html.replace(/(href|src)="\.\//g, '$1="/')

const setMeta = (html, attr, key, value) => {
  const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`)
  const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `    ${tag}\n  </head>`)
}

const FALLBACK_CSS = `<style>.prerender{max-width:760px;margin:0 auto;padding:32px 20px 64px;opacity:0;animation:prerender-show 0s 4s forwards}.prerender a{color:inherit}.prerender h2{margin-top:28px}.prerender li{margin:6px 0}@keyframes prerender-show{to{opacity:1}}</style>`

function page({ title, description, canonical, ogTitle, ogDescription, ogImage, ogType = 'website', robots, jsonld = [], body }) {
  let html = rooted(shell)
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  html = setMeta(html, 'name', 'description', description)
  html = setMeta(html, 'property', 'og:type', ogType)
  html = setMeta(html, 'property', 'og:title', ogTitle || title)
  html = setMeta(html, 'property', 'og:description', ogDescription || description)
  if (canonical) html = setMeta(html, 'property', 'og:url', canonical)
  html = setMeta(html, 'property', 'og:image', ogImage)
  html = setMeta(html, 'name', 'twitter:image', ogImage)
  if (robots) html = setMeta(html, 'name', 'robots', robots)
  const head = [
    canonical && `<link rel="canonical" href="${esc(canonical)}" />`,
    FALLBACK_CSS,
    ...jsonld.map(ld),
  ].filter(Boolean).join('\n    ')
  html = html.replace('</head>', `    ${head}\n  </head>`)
  return html.replace('<div id="root"></div>', `<div id="root"><div class="prerender">\n${body}\n</div></div>`)
}

const write = (path, html) => {
  mkdirSync(path.replace(/\/[^/]*$/, ''), { recursive: true })
  writeFileSync(path, html)
}

const RESPONSIBLE = '<p><strong>Drink responsibly.</strong> The legal drinking age depends on your state, from 18 to 25. Don’t drink and drive; book the cab before the second round.</p>'

const ORG = {
  '@type': 'Organization',
  '@id': `${SITE}#org`,
  name: 'houseBARty',
  url: SITE,
  logo: `${SITE}icon-512.png`,
}

// ---------- home ----------
const HOME_TITLE = 'houseBARty | cocktail recipes with Indian ingredients'
const HOME_H1 = 'Cocktail recipes with Indian ingredients'
// The search-result snippet. HOME_DESC (below) stays the factual summary for the fallback text and llms.txt
const HOME_META = 'Plan your house party, get recipes tailored to your palate and a shopping list for your Zepto, Blinkit or Instamart order. Don’t sip on boring Gin & Tonic anymore!'
const HOME_DESC = `${DRINKS.length} house-party cocktails you can make in India from one quick-commerce order and one liquor-shop trip. Scaled for 2 to 10, with a party planner and a step-by-step pour for every drink.`

const homeBody = [
  `<h1>${esc(HOME_H1)}</h1>`,
  `<p>${esc(HOME_DESC)} Every ingredient says where to buy it: a quick-commerce app (Blinkit, Zepto or Instamart), the liquor shop, a day-ahead order, or your own kitchen. Hard-to-find bottles come with a swap, and no recipe needs Angostura bitters.</p>`,
  ...SHELVES.flatMap(([cat, title, sub]) => {
    const list = DRINKS.filter((d) => d.category === cat)
    if (!list.length) return []
    return [
      `<h2>${esc(title)}</h2>`,
      `<p>${esc(sub)}</p>`,
      `<ul>${list.map((d) => `<li><a href="/d/${d.id}/">${esc(d.name)}</a>: ${esc(d.line)} ${d.time} min, ${esc(d.level.toLowerCase())}.</li>`).join('')}</ul>`,
    ]
  }),
  ...(COLLECTIONS.length
    ? ['<h2>For the season</h2>', `<ul>${COLLECTIONS.map((c) => `<li><a href="/${c.id}/">${esc(c.linkText)}</a>: ${esc(c.picksSub)}</li>`).join('')}</ul>`]
    : []),
  '<h2>Plan a party</h2>',
  '<p>Tell the party planner how many people are coming and what is already in your bar. It suggests drinks you can pour right away, or writes one shopping list for the whole menu that you can send to the group on WhatsApp.</p>',
  RESPONSIBLE,
].join('\n')

const homeLd = [
  { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}#site`, name: 'houseBARty', url: SITE, inLanguage: 'en-IN', publisher: { '@id': `${SITE}#org` } },
  { '@context': 'https://schema.org', ...ORG },
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'houseBARty drinks',
    itemListElement: DRINKS.map((d, i) => ({ '@type': 'ListItem', position: i + 1, url: drinkUrl(d), name: d.name })),
  },
]

write('dist/index.html', page({
  title: HOME_TITLE,
  description: HOME_META,
  canonical: SITE,
  ogTitle: 'houseBARty · house-party cocktails for India',
  ogDescription: 'Pick your crew, plan the party, and watch every drink get poured step by step.',
  ogImage: `${SITE}og/home.jpg`,
  jsonld: homeLd,
  body: homeBody,
}))

// ---------- one page per drink ----------
for (const d of DRINKS) {
  const spirit = spiritOf(d)
  const title = `${d.name} recipe · houseBARty`
  const description = `${d.line} ${d.time} min, ${d.level.toLowerCase()}. Ingredients and where to buy them in India, scaled for your crew, with a step-by-step pour.`
  const rows = d.ingredients.map((row) => {
    const ing = INGREDIENTS[row[0]]
    const amt = scaled(row, 1)
    return { text: `${amt.main} ${ing.name.toLowerCase()}`, name: ing.name, amount: amt.main, where: WHERE[ing.where]?.label, optional: ing.optional }
  })
  const related = DRINKS.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 6)

  const body = [
    `<p><a href="/">houseBARty</a> › ${esc(d.name)}</p>`,
    `<h1>${esc(d.name)}</h1>`,
    `<p>${esc(d.line)}</p>`,
    `<p>${d.time} min · ${esc(d.level)}${spirit ? ` · ${esc(spirit)}` : ''}${d.batch ? ' · Easy to make in a batch' : ''}</p>`,
    '<h2>Ingredients (one drink)</h2>',
    `<ul>${rows.map((r) => `<li>${esc(r.name)}: ${esc(r.amount)}${r.where ? ` (${esc(r.where)})` : ''}${r.optional ? ', optional' : ''}</li>`).join('')}</ul>`,
    '<p>Making it for a crowd? The app scales everything for 2, 4, 6 or 10 and writes the shopping list for you.</p>',
    '<h2>How to make it</h2>',
    `<ol>${d.steps.map((s) => `<li>${esc(s.t)}</li>`).join('')}</ol>`,
    d.batchTip ? `<h2>Making a batch</h2><p>${esc(d.batchTip)}</p>` : '',
    related.length ? `<h2>More like this</h2><ul>${related.map((x) => `<li><a href="/d/${x.id}/">${esc(x.name)}</a>: ${esc(x.line)}</li>`).join('')}</ul>` : '',
    RESPONSIBLE,
  ].filter(Boolean).join('\n')

  const recipe = {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: d.name,
    description: d.line,
    image: [`${SITE}og/${d.id}.jpg`],
    url: drinkUrl(d),
    author: { '@type': 'Organization', name: 'houseBARty', url: SITE },
    publisher: { '@id': `${SITE}#org` },
    prepTime: `PT${d.time}M`,
    totalTime: `PT${d.time}M`,
    recipeYield: '1 drink',
    recipeCategory: 'Cocktail',
    recipeCuisine: d.category === 'desi' ? 'Indian' : 'International',
    keywords: [spirit && `${spirit.toLowerCase()} cocktail`, 'house party drinks', d.batch && 'batch cocktail', d.category === 'desi' && 'desi cocktail'].filter(Boolean).join(', '),
    recipeIngredient: rows.map((r) => r.text),
    recipeInstructions: d.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s.t })),
  }
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'houseBARty', item: SITE },
      { '@type': 'ListItem', position: 2, name: d.name, item: drinkUrl(d) },
    ],
  }

  write(`dist/d/${d.id}/index.html`, page({
    title,
    description,
    canonical: drinkUrl(d),
    ogTitle: `${d.name} · houseBARty`,
    ogDescription: `${d.line} ${d.time} min, ${d.level.toLowerCase()}. Recipe, shopping list and a pour-by-pour animation.`,
    ogImage: `${SITE}og/${d.id}.jpg`,
    ogType: 'article',
    jsonld: [recipe, crumbs],
    body,
  }))
}

// ---------- seasonal pages ----------
const collectionUrl = (c) => `${SITE}${c.id}/`
for (const c of COLLECTIONS) {
  const picks = c.drinks.map((id) => DRINKS.find((d) => d.id === id)).filter(Boolean)
  const body = [
    `<p><a href="/">houseBARty</a> › ${esc(c.linkText)}</p>`,
    `<h1>${esc(c.h1)}</h1>`,
    `<p>${esc(c.lede)}</p>`,
    `<h2>${esc(c.picksTitle)}</h2>`,
    `<p>${esc(c.picksSub)}</p>`,
    `<ul>${picks.map((d) => `<li><a href="/d/${d.id}/">${esc(d.name)}</a>: ${esc(d.line)} ${d.time} min, ${esc(d.level.toLowerCase())}${d.batch ? ', batches well' : ''}.</li>`).join('')}</ul>`,
    `<h2>${esc(c.tipsTitle)}</h2>`,
    ...c.tips.map((t) => `<h3>${esc(t.q)}</h3><p>${esc(t.a)}</p>`),
    `<p><a href="/">See all ${DRINKS.length} drinks</a></p>`,
    RESPONSIBLE,
  ].join('\n')

  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: c.picksTitle,
      itemListElement: picks.map((d, i) => ({ '@type': 'ListItem', position: i + 1, url: drinkUrl(d), name: d.name })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: c.tips.map((t) => ({ '@type': 'Question', name: t.q, acceptedAnswer: { '@type': 'Answer', text: t.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'houseBARty', item: SITE },
        { '@type': 'ListItem', position: 2, name: c.linkText, item: collectionUrl(c) },
      ],
    },
  ]

  write(`dist/${c.id}/index.html`, page({
    title: c.title,
    description: c.description,
    canonical: collectionUrl(c),
    ogTitle: `${c.linkText} · houseBARty`,
    ogDescription: c.description,
    ogImage: `${SITE}og/${c.featured}.jpg`,
    jsonld,
    body,
  }))
}

// ---------- 404 ----------
write('dist/404.html', page({
  title: 'Page not found · houseBARty',
  description: 'This page doesn’t exist. Every drink is on the houseBARty home page.',
  canonical: null,
  ogImage: `${SITE}og/home.jpg`,
  robots: 'noindex',
  body: '<h1>This page doesn’t exist</h1><p><a href="/">See all the drinks</a></p>',
}))

// ---------- party rooms ----------
// Every /p/<party-id> address is served this one page (see the redirect in netlify.toml); the app
// then loads the party. It is never indexed. netlify/edge-functions/party-preview.js swaps in the
// party's own title and details when a chat app fetches the link for a preview.
write('dist/p/index.html', page({
  title: 'You’re invited · houseBARty',
  description: 'Open the invite for the date, the place and the menu, and RSVP in a few taps.',
  canonical: null,
  ogTitle: 'You’re invited to a houseBARty',
  ogDescription: 'Tap for the date, the place and the menu. RSVP in a few taps.',
  ogImage: `${SITE}og/invite.jpg`,
  robots: 'noindex, nofollow',
  body: '<h1>You’re invited to a houseBARty</h1><p>Loading the invite…</p><p><a href="/">See all the drinks</a></p>',
}))

// ---------- sitemap ----------
const urls = [
  { loc: SITE, priority: '1.0', img: 'home' },
  ...COLLECTIONS.map((c) => ({ loc: collectionUrl(c), priority: '0.9', img: c.featured })),
  ...DRINKS.map((d) => ({ loc: drinkUrl(d), priority: '0.8', img: d.id })),
]
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => {
  return `  <url>
    <loc>${esc(u.loc)}</loc>
    <lastmod>${TODAY}</lastmod>
    <priority>${u.priority}</priority>
    <image:image><image:loc>${SITE}og/${u.img}.jpg</image:loc></image:image>
  </url>`
}).join('\n')}
</urlset>
`)

// ---------- llms.txt ----------
writeFileSync('dist/llms.txt', `# houseBARty

> ${HOME_DESC}

houseBARty is a free web app for planning house-party drinks in India. Every recipe lists where each ingredient is sold (a quick-commerce app such as Blinkit, Zepto or Instamart; a licensed liquor shop; Amazon or BigBasket a day ahead; or the kitchen), offers swaps for bottles that are hard to find in India, and scales to 2, 4, 6 or 10 people. A party planner suggests drinks from what is already in your bar or writes one shopping list for a whole menu.

${SHELVES.map(([cat, title]) => {
  const list = DRINKS.filter((d) => d.category === cat)
  return list.length ? `## ${title}\n\n${list.map((d) => `- [${d.name}](${drinkUrl(d)}): ${d.line}`).join('\n')}` : ''
}).filter(Boolean).join('\n\n')}
${COLLECTIONS.length ? `\n## For the season\n\n${COLLECTIONS.map((c) => `- [${c.linkText}](${collectionUrl(c)}): ${c.picksSub}`).join('\n')}\n` : ''}
## Notes

- Drink responsibly. The legal drinking age in India depends on your state, from 18 to 25.
- Availability and prices change often; confirm in your app with your pincode.
`)

console.log(`Prerendered home, ${COLLECTIONS.length} seasonal pages, ${DRINKS.length} drink pages, 404, sitemap.xml and llms.txt for ${ORIGIN}`)
