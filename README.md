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

Shared drink links go to `d/<drink-id>/`, a tiny page written by `npm run build` (see `scripts/share-pages.mjs`). It carries the drink's preview image for WhatsApp and forwards to the drink in the app. The site address comes from `VITE_SITE_URL` in `.env` (https://housebarty.com/).

The preview images in `public/og/` are drawn by `npm run og` (needs Playwright with Chromium). Run it again after adding a drink or changing how one looks.

## Higgsfield videos

`npm run prompts` writes `HIGGSFIELD_PROMPTS.md` and `higgsfield-prompts.json`, with one video prompt per step (84 in all). Every step in the app also has a **Copy video prompt** button.

Generate the clips in Higgsfield, save them to `public/videos/<drink-id>/<step>.mp4`, and list them in `src/data/videos.js`. A step that has a clip plays the video, and a step without one falls back to the drawn animation.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`. In the repository, go to **Settings → Pages** and make sure **Source** is set to **GitHub Actions**.
