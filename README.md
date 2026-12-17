# houseBARty

House-party cocktails you can make in India: 19 desi favourites, 7 classics and 8 quick highballs, scaled for 1–2, 3–4 or 8–10 people, with a step-by-step pour animation for every recipe, a party planner, and share cards for WhatsApp and Instagram.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## What's inside

- `src/data/drinks.js`: recipes, flavour scores (0–5), effort level, crew sizes
- `src/data/ingredients.js`: every ingredient, where to buy it (quick-commerce app, liquor shop, Amazon/BigBasket, kitchen), swaps, stand-ins for the planner, spirit tips and prep recipes
- `src/lib/match.js`: filters, the planner's "what can I make from my bar" and "what should I buy" logic, and plan links
- `src/components/Planner.jsx`: the party planner
- `src/components/ShareCard.jsx`, `ShareSheet.jsx`, `src/lib/share.js`: share cards, WhatsApp messages and links
- `src/components/PourStage.jsx`: the SVG pour animation. Each step's action (rim, muddle, ice, pour, top, shake, strain, blend, stir, garnish, chill) has its own animation
- `src/components/FlavourRadar.jsx`: the flavour radar
- `src/components/DrinkSheet.jsx`: the recipe view (steps, shopping list, flavour)

To add a drink, add an object to `DRINKS`. The animation, shopping list and card are all built from the data.

## Hosting

Netlify builds `main` and serves it at https://housebarty.com (also https://housebarty.netlify.app). The build settings are in `netlify.toml`.

## Sharing and link previews

Every drink has its own page at `d/<drink-id>/`, written by `npm run build` (see `scripts/prerender.mjs`). It's the full app, which opens that drink straight away, plus the recipe as plain HTML, Recipe structured data and the drink's preview image for WhatsApp. Shared links and search results both point there. The site address comes from `VITE_SITE_URL`, set in `netlify.toml` (https://housebarty.com/); a local build uses the same default.

## Search engines

The build also writes `sitemap.xml`, `llms.txt` (a plain-text map for AI assistants) and a noindex `404.html`; `robots.txt` is in `public/`. After a deploy, `npm run indexnow` tells Bing, Yandex and the other IndexNow engines what changed. Google reads the sitemap submitted in Search Console.

Seasonal landing pages (`/christmas-cocktails/`, `/new-year-party-drinks/`) are defined in `src/data/collections.js`: headline, featured glass, picks and hosting tips. The app shows them with the home page layout, and the build writes their static page and FAQ structured data. Add a season by adding an entry there.

## Security

`netlify.toml` sets the security headers, including a Content-Security-Policy that allows only this site's own scripts. If you add analytics or any outside script, add its domain there or it will be blocked. Never commit `.env`: anything in a `VITE_` variable ends up in the public JavaScript, so keep real secrets out of the front end entirely.

The preview images in `public/og/` are drawn by `npm run og` (needs Playwright with Chromium). Run it again after adding a drink or changing how one looks.

## Higgsfield videos

`npm run prompts` writes `HIGGSFIELD_PROMPTS.md` and `higgsfield-prompts.json`, with one video prompt per step.

Generate the clips in Higgsfield, save them to `public/videos/<drink-id>/<step>.mp4`, and list them in `src/data/videos.js`. A step that has a clip plays the video, and a step without one falls back to the drawn animation.

## Deploy

Netlify deploys every push to `main` (see Hosting). `.github/workflows/deploy.yml` now publishes only redirect pages to GitHub Pages, so old abhik-s-basu.github.io/houseBARty/ links land on the same page at housebarty.com. To retire it: **Settings → Pages → Unpublish**, then delete the workflow.
