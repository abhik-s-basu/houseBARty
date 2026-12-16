// Runs after `vite build`. Writes dist/d/<drink-id>/index.html: a tiny page whose
// Open Graph tags give WhatsApp, Instagram and iMessage a proper preview card, and
// which forwards people to the drink inside the app (#<drink-id>).
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { DRINKS } from '../src/data/drinks.js'

const env = existsSync('.env') ? readFileSync('.env', 'utf8') : ''
let site = process.env.VITE_SITE_URL || (env.match(/^VITE_SITE_URL=(.*)$/m) || [])[1] || ''
if (site && !site.endsWith('/')) site += '/'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

for (const d of DRINKS) {
  const title = `${d.name} · houseBARty`
  const desc = `${d.line} ${d.time} min, ${d.level.toLowerCase()}. Recipe, shopping list and a pour-by-pour animation.`
  const img = `${site}og/${d.id}.jpg`
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="houseBARty">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${site}d/${d.id}/">
<meta property="og:image" content="${img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${img}">
<meta name="theme-color" content="#3A0F52">
<link rel="canonical" href="${site}#${d.id}">
<meta http-equiv="refresh" content="0; url=../../#${d.id}">
<script>location.replace('../../#${d.id}')</script>
</head>
<body style="background:#3A0F52;color:#FFF0F7;font-family:system-ui;padding:40px">
<p><a style="color:#FFB627" href="../../#${d.id}">Open ${esc(d.name)} on houseBARty</a></p>
</body>
</html>
`
  mkdirSync(`dist/d/${d.id}`, { recursive: true })
  writeFileSync(`dist/d/${d.id}/index.html`, html)
}
console.log(`Wrote ${DRINKS.length} share pages${site ? '' : ' (no VITE_SITE_URL set, so preview images use relative links)'}`)
