# houseBARty reels: design spec

For anyone, person or agent, building a houseBARty reel (for example a HyperFrames HTML and GSAP composition rendered to MP4). Everything here is taken from the live site and its share cards. Use only the elements in this folder; do not draw new icons, glasses or illustrations.

Canvas: **1080x1920, 9:16**. All sizes below are in pixels on that canvas.

## Colour

| Token | Hex | Use in a reel |
|---|---|---|
| Night | `#3A0F52` | Default background (hook and end cards) |
| Ink | `#2A0A3B` | Text on light surfaces, every outline, every offset shadow. Never use black |
| Paper | `#FFF0F7` | Text on night, panels and cards |
| Mango | `#FFB627` | The BAR block, the glass circle, the URL pill, Quick app tag |
| Rani | `#FF3D8B` | Shadows under circles and stickers, buttons, Liquor shop tag, the चलो, party! greeting |
| Pudina | `#1FBF75` | Kitchen tag only |
| Neela | `#3A5BFF` | Order ahead tag only |
| Nimbu | `#C7E23C` | The classic sticker, prep-time badges |

Flavour colours (chips): Meetha `#FF7AB6`, Khatta `#C7E23C`, Teekha `#FF5A36`, Fruity `#FFB627`, Bubbly `#47C6FF`, Strong `#8E5BFF`.

Each drink has its own `color` and `color2` (in `glasses/<drink>/steps.json`). Use them for the liquid, a soft glow behind the glass, and panel shadows. Never put text directly on a drink colour.

The rule: night or paper sets the scene, ink draws everything, the drink brings the colour. The only gradients are inside the liquids, the mango circle's highlight and the soft glow in the top corner of night frames, all as the share cards already draw them.

## Fonts

Self-contained copies are in `brand/fonts/` (load `brand/fonts/fonts.css`):

| File | Family | Use |
|---|---|---|
| `bricolage-grotesque-latin-wdth-normal.woff2` | `'Bricolage Grotesque Variable'` | Everything in English. Variable weight 200 to 800, width 75 to 100 via `font-variation-settings: 'wdth' N` |
| `bricolage-grotesque-latin-ext-wdth-normal.woff2` | same | Accented Latin (ā, ñ and so on) |
| `yatra-one-devanagari-400-normal.woff2` | `'Yatra One'` | Hindi stickers and the greeting only, one or two words |
| `yatra-one-latin-400-normal.woff2` | `'Yatra One'` | The Latin letters in चलो, party! |

## Type at 1080x1920

| Role | Size | Setting |
|---|---|---|
| Hook headline | 150 to 170 | Weight 800, width 76, tracking −0.045em, line height 0.9 |
| Card headline (end card, list titles) | 90 to 110 | Weight 800, width 76 to 80, tracking −0.045em, line height 0.95 |
| Drink name on a lower-third | 46 | Weight 800, width 82, tracking −0.03em, paper on an ink tab |
| Step caption | 44 | Weight 600, line height 1.25, ink on white, in the caption card |
| Supporting line | 34 to 44 | Weight 400, paper at 85% on night |
| Ingredient rows | 36 | Weight 400 name, 800 amount |
| Small print (responsibility line) | 26 to 28 | Weight 600, paper at 80% |
| Wordmark | 52 (top of a frame) to 96 (end card) | See `elements/wordmark-*.svg`; never retype it in another font |
| Hindi sticker | 38 | Yatra One, in the sticker element as supplied |

Sentence case everywhere. No all-caps, no tracked-out labels, no single highlighted word in a headline. British spelling. No exclamation marks in instructions, no emoji, and never "elevate", "curated", "exotic", "mixology magic" or "authentic Indian flavours".

## Shapes

- **Outlines:** solid ink. 3px on the site, which is 4 to 5px at reel scale (stickers 4px, panels and circles 5px).
- **Shadows:** hard offsets with no blur, ink or rani: 5px on stickers, 8 to 9px on buttons and caption cards, 10 to 14px on circles and panels.
- **Corners:** 999px for pills, chips and buttons; 20px stickers; 36 to 40px panels and caption cards; circles are circles.
- **Tilt:** stickers −6° (as supplied), the BAR block −4°, cards −1.2°, 0.8° or −0.4°. Keep it subtle; straighten nothing that the element file already tilts.
- One sticker per drink on screen, and only that drink's own sticker.

## Motion (from the site)

| Moment | How it moves |
|---|---|
| Liquid rising | Height grows from the glass bottom over **1.1s**, ease `cubic-bezier(0.3, 0.7, 0.2, 1)`, starting 0.7s into a pour step |
| Ice dropping | Each cube falls in from about 80px above and bounces: spring, stiffness 160, damping 13, 0.12s apart |
| Garnish and sticker pops | Scale from 0 and rotate from −40° to rest: spring, stiffness 260, damping 12. A second garnish follows 0.35s later |
| Rim salt | Dots pop along the rim: spring, stiffness 400, 0.04s apart |
| Step pacing | About 3s per step on a recipe page; the hero loop uses 2.4s per step and holds the finished glass for 4.2s |
| Last step | Confetti in the drink's own colours, once |
| Ambient motion | None, apart from bubbles rising in fizzy drinks. No floating, no slow zooms on text, no fades on scroll |

To animate a pour, crossfade or cut between `glasses/<drink>/step-N.svg` frames in order (they share one 400x440 frame, so the glass never moves), timing each step to the table above. Put that step's caption from `steps.json` in the lower-third. End on `finished.svg` or the last step.

Reduced motion on the site means finished glasses and no autoplay; for a reel, keep cuts clean and avoid flashing.

## Safe zones

Instagram covers the **top 250px** (profile, audio), the **bottom 350px** (caption, reply) and the **right 150px** (like, comment, share). Keep text, stickers and the URL inside x 64 to 930, y 250 to 1570. Lay `frames/safe-zones-guide.png` over your edit to check; never export it into the reel.

## Responsibility

Any reel that shows alcohol ends with "Drink responsibly." On party content add "Book the cab before the second round." Use `elements/pill-drink-responsibly` or `pill-legal-age`, or the end card, which carries it. Never make drinking look like a dare or a contest.

## Files

**`elements/`**: transparent PNG at 2x the size it should sit in a 1080-wide frame, plus a standalone SVG (fonts embedded) at that 1x size. Place the SVG at its own width and height, or the PNG at 50%.

| Element | Files (`.png` and `.svg`) | PNG pixels |
|---|---|---|
| Wordmark | `wordmark-light` (paper text, for night), `wordmark-dark` (ink text, for paper) | 1200 wide |
| Hindi stickers, one per drink | `sticker-jamun`, `sticker-masala`, `sticker-kala-khatta`, `sticker-aam-panna`, `sticker-kokum`, `sticker-amrood`, `sticker-shikanji`, `sticker-thandai`, `sticker-chai`, `sticker-paan`, `sticker-tarbooz`, `sticker-imli`, `sticker-jaljeera`, `sticker-nariyal`, `sticker-aam`, `sticker-punch`, `sticker-sangria`, `sticker-gulab`, `sticker-kaapi` | about 300x190 |
| Other stickers | `sticker-classic` (nimbu), `sticker-quick` (mango), `sticker-party-plan` (पार्टी प्लान) | about 300x190 |
| Greeting | `greeting-chalo-party` (चलो, party!) | 678x162 |
| Flavour chips | `chip-meetha-on/off`, `chip-khatta-on/off`, `chip-teekha-on/off`, `chip-fruity-on/off`, `chip-bubbly-on/off`, `chip-strong-on/off` | about 450x184 |
| Where-to-buy tags | `tag-quick-app`, `tag-liquor-shop`, `tag-order-ahead`, `tag-kitchen` | about 330x112 |
| Pills | `pill-drink-responsibly`, `pill-legal-age` | 1652x148 and wider |
| Buttons | `button-full-recipe-link-in-bio` (rani), `button-full-recipe-link-in-bio-mango`, `button-plan-my-party` | 716 to 928 wide |
| Hero circle | `hero-circle` (the mango circle with its rani shadow; put a glass on top) | 1248x1248 |

**`glasses/<drink>/`** for `minty-jamun-limonata` (7 steps), `masala-rum-cola` (5), `kala-khatta-slush` (4), `kokum-gin-fizz` (5), `amrood-mirchi-margarita` (6), `chai-old-fashioned` (4), `negroni` (4) and `mojito` (5):

- `step-0` to `step-N`: the glass after each step, transparent, in the pour animation's 400x440 frame (PNG 800x880). These are PourStage's own drawings with the tools (bottle, shaker, muddler) left out.
- `finished`: the finished drink cropped as on the menu cards (PNG 560 wide).
- `steps.json`: the drink's name, sticker, colours, and each step's action and caption, in order.

The glass SVGs are the component's own markup, so a few shapes carry their position in a CSS `transform` style. Browsers and HTML-based video tools render them exactly; a desktop vector editor may not.

**`frames/`**: 1080x1920 PNG plus the editable HTML (run `node brand/_build/vite.mjs` and open `/brand/reels/frames/<name>.html`; fields can be passed in the address, as with the Instagram templates):

| Frame | Background | What it is |
|---|---|---|
| `hook` | Night | Greeting, a big headline and one supporting line, for the first second |
| `lower-third` | Transparent | Sticker, drink name and the step caption card, resting on the bottom safe line |
| `ingredients` | Transparent | The share card's paper panel with the list and where-to-buy tags |
| `end` | Night | Wordmark, three glasses, "Full recipe and shopping list: link in bio", housebarty.com, "Drink responsibly. Book the cab before the second round." |
| `safe-zones-guide` | Transparent | Guide overlay only |

Re-render any of it with `node brand/_build/render.mjs reels`.
