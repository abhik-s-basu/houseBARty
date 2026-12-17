# houseBARty brand kit

Logos, Instagram assets and a reels kit, all drawn from the live site: the wordmark as the header renders it, `public/icon.svg`, the PourStage glasses, the Hindi stickers, the share-card layout (`.sc` in `src/styles.css`), the chips, tags, pills and buttons, and copy that is already on the site. Nothing here is a new illustration. `BRANDING.md` in the repo root is still the rulebook; `reels/DESIGN.md` is the version of it for video.

## What is where

| Folder | What it holds |
|---|---|
| `logo/` | The wordmark on night, on paper and transparent (light text and dark text), as SVG with the font embedded and PNG at 1200 and 2400px wide. The app icon at 1080px. |
| `instagram/profile/` | Profile picture, 1080x1080. The app icon, enlarged a little so it reads at 110px in the circle crop. |
| `instagram/highlights/` | Highlight covers, 1080x1920: Christmas (Masala Sangria), NYE (Cosmopolitan), Desi hits (Minty Jamun Limonata), Classics (Negroni), How-to (Kokum Gin Fizz mid-shake), Party plan (the पार्टी प्लान sticker). |
| `instagram/templates/` | Editable HTML templates, with a rendered example of each in `examples/`. Carousel slides 1080x1350: cover, recipe, shopping list, menu, CTA. Reel cover 1080x1920. Stories 1080x1920: poll, quiz, link sticker, countdown to NYE. Story examples come clean and as `-guide` versions that outline where Instagram's own sticker goes. |
| `instagram/carousels/` | Two ready-to-post carousels, each a `slides.json` plus its PNG slides: `no-angostura/` (6 slides) and `nye-for-10/` (8 slides). The suggested caption is in each `slides.json`. |
| `watermark/` | `housebarty.com` corner marks, transparent: light text, dark text and the mango pill, at 1x and 2x. |
| `reels/` | The kit for video: cut-out elements, every step of the pour for 8 drinks, 1080x1920 frames and `DESIGN.md`. |
| `fonts/` | The site's own font files (Bricolage Grotesque variable, Yatra One) and `fonts.css`, so the kit works without the repo. SIL Open Font License. |
| `_build/` | The scripts that make all of the above. |

## Making more

Everything renders through the site's own Vite dev server and the Chrome on your machine, so the glasses, fonts and colours always match the live site. You need `npm install` done in the repo and Google Chrome installed (or `CHROME_PATH` set).

```
node brand/_build/render.mjs                    # re-render everything (about 5 minutes)
node brand/_build/render.mjs carousels          # only outputs whose path contains "carousels"
node brand/_build/render.mjs nye-for-10,logo    # several filters, comma separated
node brand/_build/content.mjs                   # rebuild both carousels' slides.json from src/data
node brand/_build/index.mjs                     # refresh the file list below and the reels steps.json files
node brand/_build/vite.mjs                      # keep the server running to edit templates in a browser
```

To make a new carousel, copy a folder in `instagram/carousels/`, edit its `slides.json` and run `node brand/_build/render.mjs carousels`. Each slide names its `template` (`cover`, `recipe`, `list`, `menu` or `cta`); the fields each template takes are listed at the top of its HTML file. Drink art is picked by drink id from `src/data/drinks.js`, for example `"glass": "kokum-gin-fizz"`.

To try a template with different text, open it with the server running and pass fields in the address: `http://127.0.0.1:5299/brand/instagram/templates/carousel-cover.html?title=Kokum%20season&sticker=कोकम`. Add `&guides=1` to a story or reel cover to see the sticker slot or the 4:5 grid crop.

## Quick reference

| Token | Hex | Use |
|---|---|---|
| Night | `#3A0F52` | Backgrounds, BAR text |
| Ink | `#2A0A3B` | All text on light, outlines, offset shadows |
| Paper | `#FFF0F7` | Light backgrounds, text on night |
| Mango | `#FFB627` | BAR block, glass circle, URL pill, Quick app tag |
| Rani | `#FF3D8B` | Buttons, circle and sticker shadows, Liquor shop tag |
| Pudina | `#1FBF75` | Kitchen tag |
| Neela | `#3A5BFF` | Order ahead tag |
| Nimbu | `#C7E23C` | Prep-time badges, the classic sticker |

- Type: Bricolage Grotesque, weight 800 and width 76 to 85 for headlines, tracking −0.03 to −0.045em; Yatra One for Hindi stickers and the चलो, party! greeting only.
- Wordmark: lowercase house and ty, BAR in a mango block tilted −4°. Never HouseBarty or HOUSEBARTY. Keep clear space the height of the BAR block around it.
- Outlines are ink and solid; shadows are hard offsets with no blur; stickers tilt −6° to −7°, cards −1.2°, 0.8° or −0.4°.
- Any post that shows alcohol and asks people to act carries "Drink responsibly." (and on party posts, "Book the cab before the second round.").

## Every file

<!-- files:start -->
299 files, 16.7 MB in all (README.md not counted).

**brand/_build/**

| File | Pixels | Size |
|---|---|---|
| `chrome.mjs` |  | 5 KB |
| `content.mjs` |  | 8 KB |
| `element.html` |  | 4 KB |
| `fonts.html` |  | 3 KB |
| `glass.html` |  | 2 KB |
| `highlight.html` |  | 2 KB |
| `icon.html` |  | 1 KB |
| `index.mjs` |  | 3 KB |
| `jobs.mjs` |  | 7 KB |
| `kit.css` |  | 4 KB |
| `kit.jsx` |  | 8 KB |
| `logo.html` |  | 6 KB |
| `paths.mjs` |  | 1 KB |
| `render.mjs` |  | 3 KB |
| `svgify.js` |  | 10 KB |
| `vite.mjs` |  | 1 KB |
| `watermark.html` |  | 1 KB |

**brand/fonts/**

| File | Pixels | Size |
|---|---|---|
| `bricolage-grotesque-latin-ext-wdth-normal.woff2` |  | 31 KB |
| `bricolage-grotesque-latin-wdth-normal.woff2` |  | 77 KB |
| `files.txt` |  | 1 KB |
| `fonts.css` |  | 1 KB |
| `yatra-one-devanagari-400-normal.woff2` |  | 70 KB |
| `yatra-one-latin-400-normal.woff2` |  | 15 KB |

**brand/instagram/carousels/no-angostura/**

| File | Pixels | Size |
|---|---|---|
| `01-cover.png` | 1080x1350 | 221 KB |
| `02-menu.png` | 1080x1350 | 274 KB |
| `03-recipe.png` | 1080x1350 | 220 KB |
| `04-recipe.png` | 1080x1350 | 208 KB |
| `05-recipe.png` | 1080x1350 | 186 KB |
| `06-cta.png` | 1080x1350 | 258 KB |
| `slides.json` |  | 5 KB |

**brand/instagram/carousels/nye-for-10/**

| File | Pixels | Size |
|---|---|---|
| `01-cover.png` | 1080x1350 | 259 KB |
| `02-menu.png` | 1080x1350 | 227 KB |
| `03-list.png` | 1080x1350 | 137 KB |
| `04-list.png` | 1080x1350 | 158 KB |
| `05-list.png` | 1080x1350 | 197 KB |
| `06-list.png` | 1080x1350 | 196 KB |
| `07-menu.png` | 1080x1350 | 264 KB |
| `08-cta.png` | 1080x1350 | 261 KB |
| `slides.json` |  | 7 KB |

**brand/instagram/highlights/**

| File | Pixels | Size |
|---|---|---|
| `highlight-christmas.png` | 1080x1920 | 145 KB |
| `highlight-classics.png` | 1080x1920 | 135 KB |
| `highlight-desi-hits.png` | 1080x1920 | 157 KB |
| `highlight-how-to.png` | 1080x1920 | 141 KB |
| `highlight-nye.png` | 1080x1920 | 142 KB |
| `highlight-party-plan.png` | 1080x1920 | 45 KB |

**brand/instagram/profile/**

| File | Pixels | Size |
|---|---|---|
| `housebarty-profile-1080.png` | 1080x1080 | 88 KB |

**brand/instagram/templates/**

| File | Pixels | Size |
|---|---|---|
| `carousel-cover.html` |  | 2 KB |
| `carousel-cta.html` |  | 2 KB |
| `carousel-list.html` |  | 3 KB |
| `carousel-menu.html` |  | 4 KB |
| `carousel-recipe.html` |  | 3 KB |
| `reel-cover.html` |  | 2 KB |
| `story-countdown.html` |  | 2 KB |
| `story-link.html` |  | 2 KB |
| `story-poll.html` |  | 2 KB |
| `story-quiz.html` |  | 1 KB |

**brand/instagram/templates/examples/**

| File | Pixels | Size |
|---|---|---|
| `carousel-cover.png` | 1080x1350 | 243 KB |
| `carousel-cta.png` | 1080x1350 | 257 KB |
| `carousel-list.png` | 1080x1350 | 136 KB |
| `carousel-menu.png` | 1080x1350 | 275 KB |
| `carousel-recipe.png` | 1080x1350 | 236 KB |
| `reel-cover-grid-crop-guide.png` | 1080x1920 | 238 KB |
| `reel-cover.png` | 1080x1920 | 230 KB |
| `story-countdown-guide.png` | 1080x1920 | 208 KB |
| `story-countdown.png` | 1080x1920 | 202 KB |
| `story-link-guide.png` | 1080x1920 | 245 KB |
| `story-link.png` | 1080x1920 | 237 KB |
| `story-poll-guide.png` | 1080x1920 | 229 KB |
| `story-poll.png` | 1080x1920 | 224 KB |
| `story-quiz-guide.png` | 1080x1920 | 202 KB |
| `story-quiz.png` | 1080x1920 | 195 KB |

**brand/logo/**

| File | Pixels | Size |
|---|---|---|
| `housebarty-icon-1080.png` | 1080x1080 | 78 KB |
| `housebarty-wordmark-clear-dark-1200.png` | 1200x408 | 37 KB |
| `housebarty-wordmark-clear-dark-2400.png` | 2400x816 | 75 KB |
| `housebarty-wordmark-clear-dark.svg` | 600x204 | 103 KB |
| `housebarty-wordmark-clear-light-1200.png` | 1200x408 | 35 KB |
| `housebarty-wordmark-clear-light-2400.png` | 2400x816 | 72 KB |
| `housebarty-wordmark-clear-light.svg` | 600x204 | 103 KB |
| `housebarty-wordmark-night-1200.png` | 1200x630 | 28 KB |
| `housebarty-wordmark-night-2400.png` | 2400x1260 | 57 KB |
| `housebarty-wordmark-night.svg` | 600x315 | 103 KB |
| `housebarty-wordmark-paper-1200.png` | 1200x630 | 27 KB |
| `housebarty-wordmark-paper-2400.png` | 2400x1260 | 56 KB |
| `housebarty-wordmark-paper.svg` | 600x315 | 103 KB |

**brand/reels/**

| File | Pixels | Size |
|---|---|---|
| `DESIGN.md` |  | 9 KB |

**brand/reels/elements/**

| File | Pixels | Size |
|---|---|---|
| `button-full-recipe-link-in-bio-mango.png` | 988x280 | 24 KB |
| `button-full-recipe-link-in-bio-mango.svg` | 494x139 | 103 KB |
| `button-full-recipe-link-in-bio.png` | 928x256 | 22 KB |
| `button-full-recipe-link-in-bio.svg` | 464x127 | 103 KB |
| `button-plan-my-party.png` | 716x220 | 19 KB |
| `button-plan-my-party.svg` | 357x109 | 103 KB |
| `chip-bubbly-off.png` | 428x172 | 12 KB |
| `chip-bubbly-off.svg` | 213x86 | 103 KB |
| `chip-bubbly-on.png` | 440x184 | 13 KB |
| `chip-bubbly-on.svg` | 219x92 | 103 KB |
| `chip-fruity-off.png` | 396x172 | 11 KB |
| `chip-fruity-off.svg` | 197x86 | 103 KB |
| `chip-fruity-on.png` | 408x184 | 12 KB |
| `chip-fruity-on.svg` | 203x92 | 103 KB |
| `chip-khatta-off.png` | 420x172 | 12 KB |
| `chip-khatta-off.svg` | 209x86 | 103 KB |
| `chip-khatta-on.png` | 432x184 | 13 KB |
| `chip-khatta-on.svg` | 215x92 | 103 KB |
| `chip-meetha-off.png` | 444x172 | 13 KB |
| `chip-meetha-off.svg` | 222x86 | 103 KB |
| `chip-meetha-on.png` | 456x184 | 14 KB |
| `chip-meetha-on.svg` | 228x92 | 103 KB |
| `chip-strong-off.png` | 420x172 | 13 KB |
| `chip-strong-off.svg` | 209x86 | 103 KB |
| `chip-strong-on.png` | 432x184 | 14 KB |
| `chip-strong-on.svg` | 215x92 | 103 KB |
| `chip-teekha-off.png` | 428x172 | 13 KB |
| `chip-teekha-off.svg` | 214x86 | 103 KB |
| `chip-teekha-on.png` | 440x184 | 13 KB |
| `chip-teekha-on.svg` | 220x92 | 103 KB |
| `greeting-chalo-party.png` | 678x162 | 14 KB |
| `greeting-chalo-party.svg` | 339x81 | 115 KB |
| `hero-circle.png` | 1248x1248 | 348 KB |
| `hero-circle.svg` | 624x624 | 1 KB |
| `pill-drink-responsibly.png` | 1652x148 | 27 KB |
| `pill-drink-responsibly.svg` | 826x73 | 103 KB |
| `pill-legal-age.png` | 2072x148 | 32 KB |
| `pill-legal-age.svg` | 1035x73 | 103 KB |
| `sticker-aam-panna.png` | 404x198 | 16 KB |
| `sticker-aam-panna.svg` | 202x99 | 115 KB |
| `sticker-aam.png` | 262x184 | 11 KB |
| `sticker-aam.svg` | 131x92 | 115 KB |
| `sticker-amrood.png` | 344x192 | 15 KB |
| `sticker-amrood.svg` | 172x96 | 115 KB |
| `sticker-chai.png` | 258x182 | 11 KB |
| `sticker-chai.svg` | 129x91 | 115 KB |
| `sticker-classic.png` | 318x162 | 13 KB |
| `sticker-classic.svg` | 159x81 | 103 KB |
| `sticker-gulab.png` | 300x188 | 14 KB |
| `sticker-gulab.svg` | 150x94 | 115 KB |
| `sticker-imli.png` | 298x186 | 14 KB |
| `sticker-imli.svg` | 149x93 | 115 KB |
| `sticker-jaljeera.png` | 380x196 | 16 KB |
| `sticker-jaljeera.svg` | 190x98 | 115 KB |
| `sticker-jamun.png` | 314x188 | 13 KB |
| `sticker-jamun.svg` | 157x94 | 115 KB |
| `sticker-kaapi.png` | 278x184 | 12 KB |
| `sticker-kaapi.svg` | 139x92 | 115 KB |
| `sticker-kala-khatta.png` | 448x202 | 19 KB |
| `sticker-kala-khatta.svg` | 224x101 | 115 KB |
| `sticker-kokum.png` | 332x190 | 15 KB |
| `sticker-kokum.svg` | 166x95 | 115 KB |
| `sticker-masala.png` | 332x190 | 14 KB |
| `sticker-masala.svg` | 166x95 | 115 KB |
| `sticker-nariyal.png` | 358x194 | 16 KB |
| `sticker-nariyal.svg` | 179x97 | 115 KB |
| `sticker-paan.png` | 246x182 | 10 KB |
| `sticker-paan.svg` | 123x91 | 115 KB |
| `sticker-party-plan.png` | 438x202 | 18 KB |
| `sticker-party-plan.svg` | 219x101 | 115 KB |
| `sticker-punch.png` | 234x180 | 10 KB |
| `sticker-punch.svg` | 117x90 | 115 KB |
| `sticker-quick.png` | 280x158 | 11 KB |
| `sticker-quick.svg` | 140x79 | 103 KB |
| `sticker-sangria.png` | 380x196 | 17 KB |
| `sticker-sangria.svg` | 190x98 | 115 KB |
| `sticker-shikanji.png` | 350x192 | 17 KB |
| `sticker-shikanji.svg` | 175x96 | 115 KB |
| `sticker-tarbooz.png` | 316x188 | 14 KB |
| `sticker-tarbooz.svg` | 158x94 | 115 KB |
| `sticker-thandai.png` | 292x186 | 14 KB |
| `sticker-thandai.svg` | 146x93 | 115 KB |
| `tag-kitchen.png` | 280x112 | 7 KB |
| `tag-kitchen.svg` | 139x56 | 103 KB |
| `tag-liquor-shop.png` | 372x112 | 8 KB |
| `tag-liquor-shop.svg` | 185x56 | 103 KB |
| `tag-order-ahead.png` | 384x112 | 9 KB |
| `tag-order-ahead.svg` | 192x56 | 103 KB |
| `tag-quick-app.png` | 332x112 | 9 KB |
| `tag-quick-app.svg` | 165x56 | 103 KB |
| `wordmark-dark.png` | 1200x408 | 37 KB |
| `wordmark-dark.svg` | 600x204 | 103 KB |
| `wordmark-light.png` | 1200x408 | 35 KB |
| `wordmark-light.svg` | 600x204 | 103 KB |

**brand/reels/frames/**

| File | Pixels | Size |
|---|---|---|
| `end.html` |  | 2 KB |
| `end.png` | 1080x1920 | 239 KB |
| `hook.html` |  | 1 KB |
| `hook.png` | 1080x1920 | 164 KB |
| `ingredients.html` |  | 2 KB |
| `ingredients.png` | 1080x1920 | 100 KB |
| `lower-third.html` |  | 2 KB |
| `lower-third.png` | 1080x1920 | 62 KB |
| `safe-zones-guide.png` | 1080x1920 | 51 KB |
| `safe-zones.html` |  | 1 KB |

**brand/reels/glasses/amrood-mirchi-margarita/**

| File | Pixels | Size |
|---|---|---|
| `finished.png` | 560x548 | 48 KB |
| `finished.svg` | 280x274 | 8 KB |
| `step-0.png` | 800x880 | 25 KB |
| `step-0.svg` | 400x440 | 5 KB |
| `step-1.png` | 800x880 | 29 KB |
| `step-1.svg` | 400x440 | 5 KB |
| `step-2.png` | 800x880 | 29 KB |
| `step-2.svg` | 400x440 | 5 KB |
| `step-3.png` | 800x880 | 36 KB |
| `step-3.svg` | 400x440 | 7 KB |
| `step-4.png` | 800x880 | 45 KB |
| `step-4.svg` | 400x440 | 7 KB |
| `step-5.png` | 800x880 | 53 KB |
| `step-5.svg` | 400x440 | 8 KB |
| `steps.json` |  | 1 KB |

**brand/reels/glasses/chai-old-fashioned/**

| File | Pixels | Size |
|---|---|---|
| `finished.png` | 560x548 | 33 KB |
| `finished.svg` | 280x274 | 2 KB |
| `step-0.png` | 800x880 | 14 KB |
| `step-0.svg` | 400x440 | 1 KB |
| `step-1.png` | 800x880 | 17 KB |
| `step-1.svg` | 400x440 | 2 KB |
| `step-2.png` | 800x880 | 24 KB |
| `step-2.svg` | 400x440 | 1 KB |
| `step-3.png` | 800x880 | 36 KB |
| `step-3.svg` | 400x440 | 2 KB |
| `steps.json` |  | 1 KB |

**brand/reels/glasses/kala-khatta-slush/**

| File | Pixels | Size |
|---|---|---|
| `finished.png` | 560x756 | 39 KB |
| `finished.svg` | 280x378 | 6 KB |
| `step-0.png` | 800x880 | 22 KB |
| `step-0.svg` | 400x440 | 5 KB |
| `step-1.png` | 800x880 | 22 KB |
| `step-1.svg` | 400x440 | 5 KB |
| `step-2.png` | 800x880 | 33 KB |
| `step-2.svg` | 400x440 | 5 KB |
| `step-3.png` | 800x880 | 41 KB |
| `step-3.svg` | 400x440 | 6 KB |
| `steps.json` |  | 1 KB |

**brand/reels/glasses/kokum-gin-fizz/**

| File | Pixels | Size |
|---|---|---|
| `finished.png` | 560x796 | 48 KB |
| `finished.svg` | 280x398 | 4 KB |
| `step-0.png` | 800x880 | 19 KB |
| `step-0.svg` | 400x440 | 1 KB |
| `step-1.png` | 800x880 | 27 KB |
| `step-1.svg` | 400x440 | 2 KB |
| `step-2.png` | 800x880 | 38 KB |
| `step-2.svg` | 400x440 | 3 KB |
| `step-3.png` | 800x880 | 37 KB |
| `step-3.svg` | 400x440 | 3 KB |
| `step-4.png` | 800x880 | 50 KB |
| `step-4.svg` | 400x440 | 4 KB |
| `steps.json` |  | 1 KB |

**brand/reels/glasses/masala-rum-cola/**

| File | Pixels | Size |
|---|---|---|
| `finished.png` | 560x796 | 48 KB |
| `finished.svg` | 280x398 | 4 KB |
| `step-0.png` | 800x880 | 27 KB |
| `step-0.svg` | 400x440 | 2 KB |
| `step-1.png` | 800x880 | 30 KB |
| `step-1.svg` | 400x440 | 3 KB |
| `step-2.png` | 800x880 | 31 KB |
| `step-2.svg` | 400x440 | 3 KB |
| `step-3.png` | 800x880 | 32 KB |
| `step-3.svg` | 400x440 | 3 KB |
| `step-4.png` | 800x880 | 50 KB |
| `step-4.svg` | 400x440 | 4 KB |
| `steps.json` |  | 1 KB |

**brand/reels/glasses/minty-jamun-limonata/**

| File | Pixels | Size |
|---|---|---|
| `finished.png` | 560x796 | 66 KB |
| `finished.svg` | 280x398 | 9 KB |
| `step-0.png` | 800x880 | 29 KB |
| `step-0.svg` | 400x440 | 5 KB |
| `step-1.png` | 800x880 | 35 KB |
| `step-1.svg` | 400x440 | 6 KB |
| `step-2.png` | 800x880 | 42 KB |
| `step-2.svg` | 400x440 | 7 KB |
| `step-3.png` | 800x880 | 42 KB |
| `step-3.svg` | 400x440 | 7 KB |
| `step-4.png` | 800x880 | 44 KB |
| `step-4.svg` | 400x440 | 8 KB |
| `step-5.png` | 800x880 | 43 KB |
| `step-5.svg` | 400x440 | 8 KB |
| `step-6.png` | 800x880 | 68 KB |
| `step-6.svg` | 400x440 | 9 KB |
| `steps.json` |  | 1 KB |

**brand/reels/glasses/mojito/**

| File | Pixels | Size |
|---|---|---|
| `finished.png` | 560x796 | 59 KB |
| `finished.svg` | 280x398 | 7 KB |
| `step-0.png` | 800x880 | 30 KB |
| `step-0.svg` | 400x440 | 3 KB |
| `step-1.png` | 800x880 | 35 KB |
| `step-1.svg` | 400x440 | 5 KB |
| `step-2.png` | 800x880 | 34 KB |
| `step-2.svg` | 400x440 | 5 KB |
| `step-3.png` | 800x880 | 33 KB |
| `step-3.svg` | 400x440 | 5 KB |
| `step-4.png` | 800x880 | 61 KB |
| `step-4.svg` | 400x440 | 7 KB |
| `steps.json` |  | 1 KB |

**brand/reels/glasses/negroni/**

| File | Pixels | Size |
|---|---|---|
| `finished.png` | 560x548 | 27 KB |
| `finished.svg` | 280x274 | 2 KB |
| `step-0.png` | 800x880 | 17 KB |
| `step-0.svg` | 400x440 | 1 KB |
| `step-1.png` | 800x880 | 17 KB |
| `step-1.svg` | 400x440 | 2 KB |
| `step-2.png` | 800x880 | 24 KB |
| `step-2.svg` | 400x440 | 1 KB |
| `step-3.png` | 800x880 | 31 KB |
| `step-3.svg` | 400x440 | 2 KB |
| `steps.json` |  | 1 KB |

**brand/watermark/**

| File | Pixels | Size |
|---|---|---|
| `housebarty-watermark-dark.png` | 291x65 | 6 KB |
| `housebarty-watermark-dark@2x.png` | 582x130 | 12 KB |
| `housebarty-watermark-light.png` | 291x65 | 5 KB |
| `housebarty-watermark-light@2x.png` | 582x130 | 11 KB |
| `housebarty-watermark-pill.png` | 300x86 | 7 KB |
| `housebarty-watermark-pill@2x.png` | 600x172 | 16 KB |

<!-- files:end -->
