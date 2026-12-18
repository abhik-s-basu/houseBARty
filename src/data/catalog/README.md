# The houseBARty catalog

Everything the site knows about drinks lives in these files. The app, the share cards, the
party planner, the static share pages, the OG images and the video prompt pack all read from here.
Change it here and everything else follows.

| File | What's in it |
| --- | --- |
| `drinks.json` | Every drink: recipe, steps, flavour, glass, colours, shelf, tags, source |
| `ingredients.json` | Every ingredient: generic name, where to buy it in India, buying note, swap |
| `prep.json` | Things to make before guests arrive (syrups, infusions, rims) |
| `*.schema.json` | JSON Schemas. VS Code and most editors use them for autocomplete and red squiggles |

Run `npm run check` after any edit. `npm run build` runs it too and stops if something is wrong
(an ingredient that doesn't exist, a garnish with no drawing, a step using something that isn't in
the ingredient list, flavour out of range, and so on).

## Add a drink

1. Copy a drink in `drinks.json` that is close to yours and give it a new `id` (lower-case,
   hyphens). The id becomes the share link, `housebarty.com/d/<id>/`, so don't change it once it's live.
2. Pick the shelf. Non-desi drinks sit on their `category`'s shelf; desi drinks also need a `shelf`,
   one of the five desi counters:

   | category | shelf | on the site | sticker |
   | --- | --- | --- | --- |
   | `desi` | `chaat` | Chaat counter: imli, jeera, kala namak, chaat masala | a Hindi word in Devanagari |
   | `desi` | `phal` | Phalwala: fruit-led (jamun, kokum, aam, anar, nariyal) | a Hindi word |
   | `desi` | `mirchi` | Mirchi mode: green chilli, chilli salt, hot sauce | a Hindi word |
   | `desi` | `bagicha` | Garden & jaadu: curry leaf, herbs, colour-changing gins | a Hindi word |
   | `desi` | `mithai` | Chai & mithai: chai, kaapi, paan, thandai, dessert flavours | a Hindi word |
   | `classic` | | Classics, India edition | `classic` |
   | `mule` | | The mule club | `mule` |
   | `winter` | | Winter warmers (set `"hot": true`, glass `mug`) | a Hindi word |
   | `zero` | | Zero-proof, full flavour (no spirit allowed) | `zero` |
   | `call` | | Quick pours | `quick` |

   The shelf titles, blurbs, colours and the three drinks drawn on each picker tile (`fan`) live
   in `SHELVES` in `src/data/drinks.js`. Adding a new shelf means adding it there and to the
   `shelf` or `category` enum in `drinks.schema.json`.

3. Write `ingredients` as `[id, amount, unit]` for **one serve**. Ids come from `ingredients.json`.
   Need something new? Add it there first, with `where` and a buying `note`.
4. Write `steps`. Each one has an action `a` (it drives the animation), the instruction `t`, and
   `ing`, the ingredients going in on that step (their colour fills the glass). End with a
   `garnish` step if the drink has a garnish.
5. Fill in `spirits` (the check tells you the right value), `flavor` (0–5 on six axes), `hue`
   (how it looks, for the video prompts) and `source`.
6. Write a `jugaad`: one desi hack for this drink, shown in the yellow box under the recipe. A swap
   for the hard-to-find thing, or the kitchen tool that stands in for bar gear (steel tiffin or jam
   jar for a shaker, belan for a muddler, chai strainer, mixie). Add a `batchTip` too if it works in a jug.
7. `npm run check`, then `npm run og` to make its link preview image, then `npm run dev` to look at it.

**Seasonal specials.** The ribbon above "Pick a counter" (Christmas, for now) lists its drinks in
`src/data/specials.js` with a short note each and a `from`/`to` date window (MM-DD; it can run over
New Year). Add a drink to the catalog first, then its id there; `npm run check` catches typos.

## Field cheat sheet

- **glass**: `highball`, `rocks`, `coupe`, `jar`, `mug`, `wine`
- **garnish** (up to 2): `lime`, `lemon`, `mint`, `basil`, `curry`, `chilli`, `orange`, `grapefruit`,
  `paan`, `mango`, `guava`, `watermelon`, `pineapple`, `kiwi`, `cucumber`, `cherry`, `anar`,
  `rosemary`, `cinnamon`, `star`, `flower`, `beans`, `pista`, `marshmallow`, `dust`
- **step actions**: `rim`, `ice`, `muddle`, `pour`, `top`, `stir`, `shake`, `blend`, `strain`, `garnish`, `chill`
- **tags**: `showstopper`, `brunch`, `seasonal`, `festive`, `monsoon`, `egg`, `infusion`, `zero-proof`
- **level**: `Easy` (pour and stir), `Medium` (shaking, a syrup made ahead), `Hard` (foams, infusions)
- **color / color2**: bottom and top of the drink in the animation; **rim**: crumb colour or `null`

## House rules

- Generic names, no brand names, unless the brand is a flavour hint (“a minty jamun vodka works”).
- Everything should be buyable in Delhi, Mumbai or Bangalore: a quick-commerce app, a liquor shop,
  or Amazon/BigBasket. If it's hard to find, say so in the ingredient `note` and give a `swap`.
- Desi mixers are welcome: cola, lemon-lime soda, aam panna, jaljeera, kokum, rose sherbet,
  kala khatta, thandai, nimbu pani.
- Write steps in your own words. When a recipe is adapted from someone, credit them in `source`.
