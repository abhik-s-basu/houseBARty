# houseBARty brand guide

How houseBARty looks, sounds and moves. Every value here comes from the live code (`src/styles.css`, `src/data/*.js`). If you change a token in the code, update this file in the same commit.

## The idea

**A house party in an Indian flat, at night, after the chakna is out.** Loud colour, hand-drawn glasses, Hindi sticker labels, and recipes that work with what you can actually buy in Delhi, Mumbai and Bangalore.

Three things the brand is:

1. **Desi, not "ethnic".** Jamun, kokum, kala khatta and dark rum are the heroes. Don't treat them as exotic twists. Hindi words appear as they're used in everyday speech, not as decoration.
2. **Gen Z party energy, but easy.** Thick outlines, stickers and colour. Every screen still answers one question fast: *what do I buy, and what do I do next?*
3. **Honest and practical.** Every ingredient says where it's sold. Hard-to-find items always come with a swap. Prices are marked approximate. Alcohol is always paired with legal-age and drink-responsibly messaging.

## Name and logo

- The name is written **houseBARty**: lowercase `house`, capital `BAR`, lowercase `ty`. Never "HouseBarty", "House BARty" or "HOUSEBARTY".
- **Wordmark:** Bricolage Grotesque, weight 800, width 85, tracking −0.03em. `BAR` sits in a mango (`#FFB627`) block with 8px rounded corners, tilted −4°, in night (`#3A0F52`) text.
- **App icon** (`public/icon.svg`, plus PNGs at 180, 192 and 512px): a jamun-purple highball glass with ice, a lime wheel and mint, on a mango circle over a night background.
- Give the logo clear space at least the height of the `BAR` block on every side.

## Colour

### Core palette

| Token | Hex | Name | Use it for |
|---|---|---|---|
| `--night` | `#3A0F52` | Jamun night | Header, hero, the welcome card, the party planner, overlays. The page's opening colour |
| `--ink` | `#2A0A3B` | Ink | All text, outlines and offset shadows. Use it instead of black |
| `--paper` | `#FFF0F7` | Paper | Page background, text on night |
| `--mango` | `#FFB627` | Mango | Selected crew size, `BAR` block, hero circle, "Quick app" tags |
| `--rani` | `#FF3D8B` | Rani pink | Primary buttons, focus rings, "Liquor shop" tags, hero shadow |
| `--pudina` | `#1FBF75` | Pudina | "Kitchen" tags |
| `--neela` | `#3A5BFF` | Neela | "Order ahead" warnings, swap boxes |
| `--nimbu` | `#C7E23C` | Nimbu | Prep-time badges, "classic" stickers |

The rule: **night or paper sets the scene, ink draws everything, and the drink brings the colour.** Mango and rani are the two loud accents. Pudina, neela and nimbu are for meaning (tags and states), not decoration.

### Drink colours

Every drink has its own `color` (the liquid at the bottom) and `color2` (the lighter top), set in `src/data/catalog/drinks.json`. They tint that drink's card, its recipe page background and the active-step highlight. For example:

| Drink | `color` | `color2` |
|---|---|---|
| Minty Jamun Limonata | `#6B1E7A` | `#B04BA6` |
| Kokum Gin Fizz | `#A3124F` | `#E0477F` |
| Amrood Mirchi Margarita | `#F28A8A` | `#F7B3A8` |
| Masala Chai Old Fashioned | `#A65A1E` | `#C9803B` |
| Negroni | `#B3122E` | `#D93A4F` |

When you add a drink, pick colours that look like the real drink. Never put text directly on a drink colour. Use it for fills, tints (mixed 16–25% with white or paper) and accents.

### Flavour colours

Used in the vibe chips, card flavour bars and the radar. Keep them fixed so people learn them.

| Flavour | Hindi vibe | Hex |
|---|---|---|
| Sweet | Meetha | `#FF7AB6` |
| Sour | Khatta | `#C7E23C` |
| Masala | Teekha | `#FF5A36` |
| Fruity | Fruity | `#FFB627` |
| Fizzy | Bubbly | `#47C6FF` |
| Spirit-forward | Strong | `#8E5BFF` |

### Where-to-buy tags

| Tag | Means | Colour |
|---|---|---|
| Quick app | Blinkit, Zepto or Instamart | Mango `#FFB627` |
| Liquor shop | Licensed liquor shop (apps don't sell alcohol) | Rani `#FF3D8B` |
| Order ahead | Amazon or BigBasket, a day or two ahead | Neela `#3A5BFF` |
| Kitchen | Already at home, or made at home | Pudina `#1FBF75` |

### Contrast

Checked against WCAG 2.1:

| Pair | Ratio | OK for |
|---|---|---|
| Ink on paper | 15.8 : 1 | Everything |
| Paper on night | 13.9 : 1 | Everything |
| Ink on nimbu | 11.9 : 1 | Everything |
| Ink on mango | 9.9 : 1 | Everything |
| Ink on pudina | 7.3 : 1 | Everything |
| `#B0175E` on paper | 6.1 : 1 | Small pink text |
| Ink on rani | 5.2 : 1 | Everything |
| White on neela | 5.1 : 1 | Everything |
| White on rani | 3.3 : 1 | **Avoid.** Use ink on rani |
| Rani on paper | 3.0 : 1 | **Avoid for text.** Use `#B0175E` |

## Typography

| Role | Typeface | Setting |
|---|---|---|
| Everything | **Bricolage Grotesque** (variable) | Body 17px (16px on phones), line height 1.5 |
| Headlines | Bricolage Grotesque | Weight 800, width 78–85, tracking −0.03 to −0.04em, line height 1.05 |
| Hindi stickers and greetings | **Yatra One** | One or two words only |

- **Type sizes:** hero headline `clamp(2.6rem, 6.4vw, 5.4rem)`, section titles `clamp(1.9rem, 3.6vw, 2.8rem)`, recipe titles `clamp(2rem, 3.8vw, 3rem)`, card names 1.35rem (1.02rem on phones).
- Both fonts are bundled through Fontsource, so the site needs no font CDN and works offline.
- Use sentence case everywhere. No all-caps labels, and no tracked-out eyebrow text above headings.
- Never colour or italicise a single word in a headline to make it stand out.
- Keep lines under about 70 characters.

## Shapes and surfaces

The look is **cut-out stickers on a party table**.

- **Outlines:** 3px solid ink (`--line`) on cards, sheets, buttons and the glasses themselves.
- **Shadows:** hard offset shadows, never blurred. Use `5px 5px 0 ink` on cards, `4px 4px 0` on buttons and captions, and `10px 10px 0` on the recipe sheet. The hero circle uses a rani shadow and the welcome card a mango one.
- **Corner radius depends on the element:** 999px for pills, chips and buttons, 28px for cards, 32px for the recipe sheet, 18–22px for panels inside it, 48px for the bottom of the hero.
- **Tilt:** cards sit at −1.2°, 0.8° or −0.4° in rotation, and straighten on hover. Stickers sit at −7°. Selected chips tilt −2°. Tilt is part of the personality, so keep it subtle. Cards don't tilt on phones.
- **Press feedback:** buttons and cards move 3px toward their shadow when pressed.

## Stickers

Each desi drink has a Hindi sticker, set in Yatra One on paper with an ink outline, rotated −7°: जामुन, मसाला, काला खट्टा, आम पन्ना, कोकम, अमरूद, शिकंजी, ठंडाई, चाय, पान, तरबूज़, इमली.

- Use the word people actually say: the ingredient or the drink's street name.
- Classics get an English `classic` sticker on nimbu, mules get `mule` on ginger (`#F0D9A0`), zero-proof drinks get `zero` on mint (`#8EE3C0`), and quick pours get `quick` on mango. Winter warmers use a Hindi word like the desi drinks (गरम, चाय).
- Keep it to one sticker per card. The welcome card's and planner's चलो, party! and the plan card's पार्टी प्लान are the only other Hindi display text.

## Illustration

All drink art is drawn in code (`src/components/PourStage.jsx`), not from photos or stock images.

- **Glasses:** highball, rocks, coupe and mason jar, outlined in ink, half-transparent white glass, with one white shine stroke on the left.
- **Liquids** are flat colour layers that settle into the drink's two-colour gradient once stirred or garnished.
- **Garnishes** are simple and recognisable: lime wheel, mint sprig, green chilli, orange twist, cinnamon stick, paan leaf, raw mango, guava slice, watermelon wedge, pista and rose sprinkles.
- **Tools** (bottle, soda can, shaker, mixer jar, muddler, bar spoon) use the same ink outline and steel greys `#C9D3DD` and `#DCE3EA`.
- **New art should match:** 3–3.5px ink strokes, flat fills, no gradients except on liquids, no drop shadows, no realistic textures.

### Video (Higgsfield)

Generated clips replace the drawn animation for a step. They should feel like the same party:

- Vertical 9:16, about 5 seconds, macro, slow motion.
- Shot on a colourful Indian kitchen counter at night: fairy lights, steel tumbler, a bowl of chakna, soft bokeh.
- Bright, saturated colours. No text and no faces.

`npm run prompts` writes a matching prompt for every step to `HIGGSFIELD_PROMPTS.md`.

## Motion

- **One signature moment:** the hero glass makes the Minty Jamun Limonata on loop. Each recipe page plays its own pour, step by step, about 3 seconds per step.
- **Springy, not floaty:** garnishes and stickers pop in with springs, ice falls and bounces, and liquid rises in about 1.1s with an ease-out.
- **Motion answers people:** filtering reshuffles the cards, opening a recipe slides it up, and the last step ends in confetti in the drink's colours.
- **No ambient motion** beyond the hero glass and the bubbles in fizzy drinks. Sections don't fade in as you scroll.
- **Reduced motion is respected everywhere.** With the system setting on, glasses show their finished state, nothing autoplays, and confetti is off.

## Voice

Talk like the friend who always ends up making the drinks: warm, a little cheeky, very clear.

- **Plain and specific.** "One nimbu gives about 20 ml." "Order a day ahead."
- **Everyday Hinglish, lightly.** Nimbu, pudina, kala namak, gur, chakna, kirana and theka-level vocabulary is welcome. Don't explain words that every Indian reader knows.
- **One joke per drink, at most.** It goes in the drink's one-line description or a step ("Gently, or it gets angry." "Add a lime wedge, and maybe a warning."). Instructions themselves stay straight.
- **Steps start with a verb** and do one thing each: "Pour in the gin." "Top with soda."
- **Buttons say exactly what happens**, and the confirmation repeats it: "Copy list for WhatsApp" leads to "List copied. Paste it in the group chat."
- **Empty states give direction:** "Nothing ticks every box. Drop a filter to see more."
- **Never:** "elevate", "curated", "exotic", "mixology magic", "authentic Indian flavours", exclamation marks in instructions, or emoji in the interface.

### Responsibility copy

This always appears, and its tone never gets cheeky:

- The welcome card on first visit asks "Need help planning a party?" and carries a legal-age line: "For people of legal drinking age where they live. Please drink responsibly."
- The footer: "Drink responsibly." plus "The legal drinking age depends on your state, from 18 to 25" and "Don't drink and drive; book the cab before the second round."
- Spirits are always tagged "Liquor shop", with a note that quick-commerce apps don't sell alcohol in most cities.

### Brand names

Name the kind of bottle, not the brand: "Dark rum", "Red bitter aperitif", "Triple sec". A brand is only fine when it is the flavour itself (a flavoured vodka, for example). Where it helps, suggest the upgrade in the note: a pink or flavoured gin, a flavoured tonic.

## Accessibility

- Visible focus on everything: a 3px rani outline with 3px offset.
- Tap targets at least 44px on phones.
- Flavour is never shown by colour alone. Bars and the radar always have text labels or an aria-label with the numbers.
- Every drawn glass has a text label, and step captions are announced as they change.

## Do and don't

| Do | Don't |
|---|---|
| Use ink (`#2A0A3B`) for text and lines | Use pure black or grey outlines |
| Hard offset shadows | Soft blurred shadows |
| Let each drink tint its own card and page | Add gradient washes as decoration |
| One Hindi sticker per drink | Scatter Devanagari as decoration |
| Name where every ingredient is sold | Assume imported bitters, liqueurs or syrups |
| Offer a swap for anything hard to find | Leave a recipe that can't be made in India |
| Keep alcohol paired with age and responsibility copy | Make drinking look like a dare or a contest |

## Share cards

Every drink and every party plan can be shared as an image card, drawn from the same tokens as the site.

- **Sizes:** Post 1080×1350 (WhatsApp, feed), Story 1080×1920 (Instagram), Link preview 1200×630 (the image WhatsApp shows under a link).
- **Layout:** jamun-night background with a soft glow in the drink's colour, the wordmark top left, the mango circle with the glass, the sticker, the name in tight display type, flavour bars, then a paper panel with the recipe. The site address sits in a mango pill at the bottom.
- **Plan cards** use the पार्टी प्लान sticker, a grid of the drinks with their glasses, and the shopping list or the bar inventory.
- Link previews live in `public/og/`. Redraw them with `npm run og` after changing how a drink looks.

