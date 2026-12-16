# houseBARty

House-party cocktails you can make in India: 12 desi favourites and 4 classics, scaled for 1–2, 3–4 or 8–10 people, with a step-by-step pour animation for every recipe.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## What's inside

- `src/data/drinks.js`: recipes, flavour scores (0–5), crew sizes, city notes
- `src/data/ingredients.js`: every ingredient, where to buy it (quick-commerce app, liquor shop, Amazon/BigBasket, kitchen), swaps, zero-proof replacements and prep recipes
- `src/components/PourStage.jsx`: the SVG pour animation. Each step's action (rim, muddle, ice, pour, top, shake, strain, blend, stir, garnish, chill) has its own animation
- `src/components/FlavourRadar.jsx`: the flavour radar
- `src/components/DrinkSheet.jsx`: the recipe view (steps, shopping list, flavour)

To add a drink, add an object to `DRINKS`. The animation, shopping list and card are all built from the data.

## Higgsfield videos

`npm run prompts` writes `HIGGSFIELD_PROMPTS.md` and `higgsfield-prompts.json`, with one video prompt per step (84 in all). Every step in the app also has a **Copy video prompt** button.

Generate the clips in Higgsfield, save them to `public/videos/<drink-id>/<step>.mp4`, and list them in `src/data/videos.js`. A step that has a clip plays the video, and a step without one falls back to the drawn animation.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages through `.github/workflows/deploy.yml`. In the repository, go to **Settings → Pages** and make sure **Source** is set to **GitHub Actions**.
