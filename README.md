# houseBARty

House-party cocktails you can make in India: 123 drinks across ten counters (47 desi favourites split into chaat, fruit, mirchi, garden and chai-and-mithai counters, plus 27 classics, 10 mules, 8 winter warmers, 13 zero-proof and 18 quick pours), each with a desi jugaad tip, scaled for 1–2, 3–4, 5–6 or 8–10 people, with a step-by-step pour animation for every recipe, a party planner, and share cards for WhatsApp and Instagram.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## What's inside

- `src/data/catalog/`: **the drink catalog, the single source of truth.** `drinks.json` (every recipe with its steps, flavour, glass, colours, shelf, tags and source), `ingredients.json` (where to buy each thing in India, swaps, stand-ins), `prep.json`, JSON Schemas for editor autocomplete, and a [README](src/data/catalog/README.md) on adding drinks
- `src/data/drinks.js`, `src/data/ingredients.js`: load the catalog, plus shelves, flavour axes, crew sizes, spirit tips and what the planner asks about
- `scripts/check-catalog.mjs`: `npm run check`, run before every build, catches broken references in the catalog
- `src/lib/match.js`: filters, the planner's "what can I make from my bar" and "what should I buy" logic, and plan links
- `src/components/Planner.jsx`: the party planner
- `src/components/ShareCard.jsx`, `ShareSheet.jsx`, `src/lib/share.js`: share cards, WhatsApp messages and links
- `src/components/PourStage.jsx`: the SVG pour animation. Each step's action (rim, muddle, ice, pour, top, shake, strain, blend, stir, garnish, chill) has its own animation
- `src/components/FlavourRadar.jsx`: the flavour radar
- `src/components/DrinkSheet.jsx`: the recipe view (steps, shopping list, flavour)
- `src/data/specials.js`, `src/components/SpecialRibbon.jsx`: the seasonal ribbon above "Pick a counter" (the Christmas special runs 1 December to 6 January and hides itself after; add `?special=christmas` to the URL to preview it out of season)

To add a drink, add an entry to `src/data/catalog/drinks.json` (see the [catalog README](src/data/catalog/README.md)) and run `npm run check`. The animation, shopping list, card, planner and share page are all built from it.

## Hosting

Netlify builds `main` and serves it at https://housebarty.com (also https://housebarty.netlify.app). The build settings are in `netlify.toml`.

## Sharing and link previews

Every drink has its own page at `d/<drink-id>/`, written by `npm run build` (see `scripts/prerender.mjs`). It's the full app, which opens that drink straight away, plus the recipe as plain HTML, Recipe structured data and the drink's preview image for WhatsApp. Shared links and search results both point there. The site address comes from `VITE_SITE_URL`, set in `netlify.toml` (https://housebarty.com/); a local build uses the same default.

### Party invites

A party room (`/p/<party-id>`) comes with an invite card in one of nine designs, picked while making the invite and changeable under **Edit details**: houseBARty, Christmas, New Year's Eve, Birthday, Disco night, Sundowner, Cocktail hour, Filmy night and Tropical (their stickers are in English). The festive two come first from mid-November to early January. The designs live in `src/data/inviteThemes.js` (colours in `styles.css` under `.th-<id>`, drawings in `src/components/ThemeDeco.jsx`); the server only keeps the id (`THEMES` in `src/lib/partyRules.js`).

- On a phone, the host's **Send on WhatsApp** shares the card picture with the invite message as its caption. On a computer it sends the message, and the link's preview shows the design (`public/og/invite-<theme>.jpg`, made by `npm run og -- invite`, swapped in by `netlify/edge-functions/party-preview.js`).
- The card carries no room name or link: the RSVP link goes in the message.
- The host taps the date from a three-week strip of days (or **Pick another date** for a calendar); dates are stored as `yyyy-mm-dd`.
- The host picks which spirits guests can choose from (`offer`, default gin, vodka, rum, whisky, wine and beer). Guests see only those, and the server drops anything else a guest sends (`cleanGuest` in `netlify/lib/party-core.mjs`). Older parties with no `offer` show every spirit.
- Guests who RSVP get confetti in the design's colours and a ticket (`src/components/Ticket.jsx`) with their name, the details and a stamp.

### Party menu

Once RSVPs are in, the host makes the final menu (`src/components/PartyMenu.jsx`). It comes to the top of the host's page when RSVPs are closed.

- **From our bar**: search all drinks, or pick from those suggested by the RSVPs. It starts with the suggested four.
- **Add your own**: a name and, optionally, what goes in it. `readRecipe` in `src/lib/partyMenu.js` reads the words (spirits, mixers, garnish, rims, colour words such as *blue curacao*) and draws the drink with `PourStage`. The host can change the glass, colour and garnish.
- Up to 8 drinks. The first three go on the invite card.
- **Save and share** opens the menu picture: a post or a story in the party's invite design. The WhatsApp message lists the drinks.
- The server stores the menu as a list: catalog ids, plus `{n, t, g, c, i, x, r}` for the host's own drinks, checked by `cleanMenu`. Guests get the menu only while **Show guests the menu** is on, and never the host's recipe text (`t`).
- Once the menu is out, guests tap the drinks they're up for: on the party page (saved a moment after the last tap, even after RSVPs close) or while RSVPing. Picks are stored on the guest's RSVP as `pk` (catalog ids, or `own:<name>` for the host's own; `menuKey`), and anything not on the menu is dropped. The host sees who's up for each drink, the most wanted, and each guest's picks.
- **Use the suggested menu instead** clears it, and the menu follows the RSVPs again.

### Booze counter

**Booze counter** in the header (or `/#counter`) opens `src/components/BoozeCounter.jsx`: tap a tile for every beer, peg, cocktail, shot or wine, and for water, which is not counted as a drink. Each tap is timestamped and kept on the phone only (`localStorage` key `hb-night`); nothing goes to a server. The counter shows the total, time out and pace, and suggests water after 4 drinks in an hour with none. A count older than 12 hours offers to share it or start a new night.

**Done? Share my night** makes an image: a cocktail glass in outline (lime wheel, umbrella, cherry) with the drink count inside and a small houseBARty logo below. It comes as a see-through sticker to copy and paste on a story or photo, on the person's own photo (it keeps the photo's shape, up to 2160px on the long side, saved as JPEG; the glass can be dragged anywhere and resized with a pinch or the slider; the photo is never uploaded), or as a card in our colours, at 4:5 or 9:16.

## Search engines

The build also writes `sitemap.xml`, `llms.txt` (a plain-text map for AI assistants) and a noindex `404.html`; `robots.txt` is in `public/`. After a deploy, `npm run indexnow` tells Bing, Yandex and the other IndexNow engines what changed. Google reads the sitemap submitted in Search Console.

Seasonal landing pages (`/christmas-cocktails/`, `/new-year-party-drinks/`) are defined in `src/data/collections.js`: headline, featured glass, picks and hosting tips. The app shows them with the home page layout, and the build writes their static page and FAQ structured data. Add a season by adding an entry there.

## Feedback

The **Feedback** button in the header (and on party pages) opens a short form that posts to
Netlify Forms as the form `feedback` (subject, kind, message, optional email, page). Netlify uses
`subject` as the notification email's subject and `email` as its Reply-To. Netlify finds the form
through the hidden copy in `index.html`. One-time setup in the Netlify dashboard:

1. **Forms**: turn on form detection, then redeploy.
2. **Forms > Submission notifications > Add notification > Email notification**: send submissions of
   the `feedback` form to founders@housebarty.com.

Submissions also stay listed under **Forms > feedback**. If a post fails, the form offers a
ready-written email to founders@housebarty.com instead.

## Security

`netlify.toml` sets the security headers, including a Content-Security-Policy that allows only this site's own scripts. If you add analytics or any outside script, add its domain there or it will be blocked. Never commit `.env`: anything in a `VITE_` variable ends up in the public JavaScript, so keep real secrets out of the front end entirely.

The preview images in `public/og/` are drawn by `npm run og` (needs Playwright with Chromium). Run it again after adding a drink or changing how one looks.

## Higgsfield videos

`npm run prompts` writes `HIGGSFIELD_PROMPTS.md` and `higgsfield-prompts.json`, with one video prompt per step.

Generate the clips in Higgsfield, save them to `public/videos/<drink-id>/<step>.mp4`, and list them in `src/data/videos.js`. A step that has a clip plays the video, and a step without one falls back to the drawn animation.

## Deploy

Netlify deploys every push to `main` (see Hosting). `.github/workflows/deploy.yml` now publishes only redirect pages to GitHub Pages, so old abhik-s-basu.github.io/houseBARty/ links land on the same page at housebarty.com. To retire it: **Settings → Pages → Unpublish**, then delete the workflow.
