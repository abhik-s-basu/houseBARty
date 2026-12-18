import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import PourStage from './components/PourStage.jsx'
import DrinkSheet from './components/DrinkSheet.jsx'
import Planner from './components/Planner.jsx'
import ShareSheet from './components/ShareSheet.jsx'
import ShelfPicker from './components/ShelfPicker.jsx'
import SpecialRibbon from './components/SpecialRibbon.jsx'
import { FeedbackButton } from './components/Feedback.jsx'
import BoozeCounter, { BoozeCounterButton } from './components/BoozeCounter.jsx'
import { DRINKS, FLAVOR_AXES, CREW, SHELVES, shelfOf } from './data/drinks.js'
import { INGREDIENTS, WHERE, SPIRITS } from './data/ingredients.js'
import { LEVELS, filterDrinks, encodePlan, decodePlan, spiritLabel } from './lib/match.js'
import { drinkText, drinkUrl, planText, planUrl, stripPlan } from './lib/share.js'
import { COLLECTIONS, collectionFromPath } from './data/collections.js'
import { activeSpecial } from './data/specials.js'

// On a seasonal page (/christmas-cocktails/ etc.) the home page gets that page's hero and picks
const COLLECTION = collectionFromPath(location.pathname)
// The seasonal ribbon (e.g. Christmas) is shown only inside its date window; ?special=<id> previews one
const SPECIAL = activeSpecial(new Date(), new URLSearchParams(location.search).get('special'))

const save = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage unavailable */ }
}
const stored = (k, d) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d }
}

// #plan, #plan-<code>, #counter or #<drink-id>
function readHash() {
  const h = decodeURIComponent(location.hash.slice(1))
  if (h === 'counter') return { counter: true }
  if (h === 'plan') return { planner: { initial: null } }
  if (h.startsWith('plan-')) return { planner: { initial: decodePlan(h.slice(5)) } }
  if (DRINKS.some((d) => d.id === h)) return { drink: h }
  return {}
}

const clearHash = () => {
  try { history.replaceState(null, '', location.pathname + location.search) } catch { location.hash = '' }
}

const latin = (s) => /^[a-z]/i.test(s)
const NO_FILTERS = { shelf: null, vibes: [], spirits: [], levels: [] }
const isFiltering = (f) => Boolean(f.shelf) || f.vibes.length + f.spirits.length + f.levels.length > 0

export default function App() {
  const first = useMemo(readHash, [])
  const [crewId, setCrewId] = useState(() => stored('hb-crew', 'squad'))
  const [filters, setFilters] = useState(NO_FILTERS)
  const [openId, setOpenId] = useState(first.drink || null)
  const [planner, setPlanner] = useState(first.planner || null)
  const [share, setShare] = useState(null)
  const [counter, setCounter] = useState(!!first.counter)
  const [welcome, setWelcome] = useState(() => !stored('hb-welcomed', false) && !location.hash && !COLLECTION)

  useEffect(() => save('hb-crew', crewId), [crewId])

  useEffect(() => {
    const onHash = () => {
      const r = readHash()
      setOpenId(r.drink || null)
      if (r.planner) setPlanner(r.planner)
      if (r.counter) setCounter(true)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const crew = { ...CREW.find((c) => c.id === crewId), options: CREW }
  const open = DRINKS.find((d) => d.id === openId)

  // From the menu a drink gets its own address; from inside the planner it opens on top
  const openDrink = (id) => { if (planner) setOpenId(id); else location.hash = id }
  const closeDrink = () => { if (!planner) clearHash(); setOpenId(null) }
  const openPlanner = () => { setWelcome(false); save('hb-welcomed', true); setPlanner({ initial: null }) }
  const closePlanner = () => { clearHash(); setPlanner(null) }
  const onPlan = (answers) => {
    try { history.replaceState(null, '', answers ? `#plan-${encodePlan(answers)}` : '#plan') } catch { /* ignore */ }
  }

  // `pool` ignores the counter so the picker can count each one; `matches` is what's on show
  const pool = useMemo(() => filterDrinks(filters), [filters])
  const matches = filters.shelf ? pool.filter((d) => shelfOf(d) === filters.shelf) : pool
  const setShelf = (shelf) => setFilters((f) => ({ ...f, shelf }))
  const spin = () => matches.length && openDrink(matches[Math.floor(Math.random() * matches.length)].id)

  return (
    <>
      <a className="skip" href="#menu">Skip to the drinks</a>
      <header className="top">
        <a className="wordmark" href={COLLECTION ? '/' : '#'} onClick={(e) => { if (COLLECTION) return; e.preventDefault(); closeDrink(); scrollTo({ top: 0, behavior: 'smooth' }) }}>
          house<b>BAR</b>ty
        </a>
        <div className="top-actions">
          <FeedbackButton />
          <BoozeCounterButton onOpen={() => setCounter(true)} />
        </div>
      </header>

      <Hero onOpen={openDrink} onPlan={openPlanner} collection={COLLECTION} />

      {COLLECTION && <CollectionPicks c={COLLECTION} onOpen={openDrink} />}

      <main id="menu" className="menu">
        {SPECIAL && !COLLECTION && <SpecialRibbon special={SPECIAL} onOpen={openDrink} />}
        <ShelfPicker shelf={filters.shelf} setShelf={setShelf} pool={pool} onSpin={spin} />
        <FilterBar filters={filters} setFilters={setFilters} count={matches.length} />

        <AnimatePresence initial={false}>
          {matches.length === 0 && (
            <motion.div className="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p>Nothing ticks every box. Drop a filter to see more.</p>
              <button className="big-btn" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>
            </motion.div>
          )}
        </AnimatePresence>

        {SHELVES.map((s) => {
          const list = matches.filter((d) => shelfOf(d) === s.id)
          return list.length > 0 && <Shelf key={s.id} id={`shelf-${s.id}`} title={s.title} sub={s.sub} drinks={list} onOpen={openDrink} collapse={!isFiltering(filters)} />
        })}

        <section className="where-key" aria-label="Where to buy">
          <h2>Where it all comes from</h2>
          <ul>
            {Object.entries(WHERE).map(([k, w]) => (
              <li key={k}>
                <span className="where" style={{ background: w.color }}>{w.short}</span>
                <span>{k === 'qc' && 'Mixers, juice, mint, nimbu, ice. Delivered in 10–15 minutes.'}
                  {k === 'liquor' && 'Spirits, wine and liqueurs from a licensed shop. Quick-commerce apps don’t sell alcohol in most cities.'}
                  {k === 'online' && 'Jamun and kokum syrups, aparajita flowers, agave. Order a day or two before the party.'}
                  {k === 'kitchen' && 'Kala namak, jeera, chaat masala and the syrups you make at home.'}</span>
              </li>
            ))}
          </ul>
          <p className="bitters">No Angostura? None of these recipes need it. The chai syrup’s laung and elaichi, a pinch of kala namak, or an orange peel do the same job.</p>
        </section>
      </main>

      <footer className="foot">
        <p><strong>Drink responsibly.</strong> The legal drinking age depends on your state, from 18 to 25. Don’t drink and drive; book the cab before the second round.</p>
        <p className="small">Availability checked December 2026 and it changes often, so confirm in your app with your pincode.</p>
        {COLLECTIONS.length > 0 && (
          <p className="small foot-links">
            {COLLECTION && <><a href="/">All drinks</a> · </>}
            {COLLECTIONS.filter((c) => c !== COLLECTION).map((c, i) => (
              <span key={c.id}>{i > 0 && ' · '}<a href={`/${c.id}/`}>{c.linkText}</a></span>
            ))}
          </p>
        )}
      </footer>

      <AnimatePresence>
        {planner && (
          <Planner
            key="planner"
            initial={planner.initial}
            crewId={crewId}
            onClose={closePlanner}
            onOpenDrink={openDrink}
            onPlan={onPlan}
            onShare={(plan) => setShare({ kind: 'plan', plan })}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <DrinkSheet
            key={open.id}
            drink={open}
            crew={crew}
            onClose={closeDrink}
            onCrew={setCrewId}
            onShare={() => setShare({ kind: 'drink', drink: open })}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {share && (
          <ShareSheet
            key="share"
            kind={share.kind}
            drink={share.drink}
            plan={share.plan}
            title={share.kind === 'drink' ? share.drink.name : 'your party plan'}
            text={share.kind === 'drink' ? drinkText(share.drink) : planText(share.plan)}
            url={share.kind === 'drink' ? drinkUrl(share.drink) : planUrl(stripPlan(share.plan))}
            fileName={share.kind === 'drink' ? share.drink.id : 'housebarty-party-plan'}
            onClose={() => setShare(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {counter && <BoozeCounter onClose={() => { if (location.hash === '#counter') clearHash(); setCounter(false) }} />}
      </AnimatePresence>

      <AnimatePresence>
        {welcome && (
          <Welcome
            onYes={openPlanner}
            onNo={() => { setWelcome(false); save('hb-welcomed', true) }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function Hero({ onOpen, onPlan, collection }) {
  const reduce = useReducedMotion()
  const featured = (collection && DRINKS.find((d) => d.id === collection.featured)) || DRINKS[0]
  const n = featured.steps.length
  const [step, setStep] = useState(reduce ? n - 1 : 0)

  useEffect(() => {
    if (reduce) return
    const t = setTimeout(() => setStep((s) => (s + 1) % n), step === n - 1 ? 4200 : 2400)
    return () => clearTimeout(t)
  }, [step, reduce, n])

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>{collection ? collection.h1 : 'What are we pouring tonight?'}</h1>
        <p className="lede">{collection ? collection.lede : 'House-party cocktails you can make from a quick-commerce order and one trip to the liquor shop. No fancy bitters needed.'}</p>


        <div className="hero-cta">
          <button className="big-btn plan-big" onClick={onPlan}>
            <span className="plan-dot" aria-hidden="true" />
            Help me plan a party
          </button>
          {collection
            ? <a className="hero-browse" href="#picks">or see the {collection.drinks.length} picks ↓</a>
            : <a className="hero-browse" href="#menu">or browse all {DRINKS.length} drinks ↓</a>}
        </div>
      </div>

      <button className="hero-stage" onClick={() => onOpen(featured.id)} aria-label={`Open ${featured.name}`}>
        <span className="hero-blob" aria-hidden="true" />
        <PourStage drink={featured} step={step} />
        <span className="hero-tag">
          <span className="sticker">{featured.sticker}</span>
          <b>{featured.name}</b>
          <AnimatePresence mode="wait">
            <motion.span
              key={step}
              className="hero-step"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              {featured.steps[step].t}
            </motion.span>
          </AnimatePresence>
          <span className="hero-open">Tap the glass for the full recipe</span>
        </span>
      </button>
    </section>
  )
}

function FilterBar({ filters, setFilters, count }) {
  const flip = (key, v) => setFilters((f) => ({ ...f, [key]: f[key].includes(v) ? f[key].filter((x) => x !== v) : [...f[key], v] }))
  const any = isFiltering(filters)
  const rows = [
    ['vibes', 'Vibe', FLAVOR_AXES.map((a) => [a.key, a.vibe, a.color])],
    ['spirits', 'Spirit', SPIRITS.map((s) => [s.key, s.label])],
    ['levels', 'Effort', LEVELS.map((l) => [l, l])],
  ]
  return (
    <section className="filters" aria-label="Filter the drinks">
      {rows.map(([key, label, opts]) => (
        <div key={key} className="f-row" role="group" aria-label={label}>
          <span className="f-label">{label}</span>
          <div className="f-chips">
            {opts.map(([v, text, color]) => {
              const on = filters[key].includes(v)
              return (
                <button key={v} className={`fchip ${on ? 'on' : ''}`} aria-pressed={on} style={color ? { '--c': color } : undefined} onClick={() => flip(key, v)}>
                  {color && <span className="f-dot" aria-hidden="true" />}{text}
                </button>
              )
            })}
          </div>
        </div>
      ))}
      <p className="f-count" aria-live="polite">
        {any ? <>Showing {count} of {DRINKS.length} drinks</> : <>{DRINKS.length} drinks. Tap to filter.</>}
        {any && <button className="f-clear" onClick={() => setFilters(NO_FILTERS)}>Clear all</button>}
      </p>
    </section>
  )
}

// A seasonal page's picks and hosting tips, built from the same shelf and panel as the home page
function CollectionPicks({ c, onOpen }) {
  const drinks = c.drinks.map((id) => DRINKS.find((d) => d.id === id)).filter(Boolean)
  return (
    <section id="picks" className="menu collection">
      <Shelf title={c.picksTitle} sub={c.picksSub} drinks={drinks} onOpen={onOpen} />
      <section className="where-key">
        <h2>{c.tipsTitle}</h2>
        <div className="tips">
          {c.tips.map((t) => (
            <div key={t.q}>
              <h3>{t.q}</h3>
              <p>{t.a}</p>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}

// Long shelves show a first row or two, then a button for the rest
const SHELF_PEEK = 8

function Shelf({ id, title, sub, drinks, onOpen, collapse }) {
  const [open, setOpen] = useState(false)
  const folded = collapse && !open && drinks.length > SHELF_PEEK + 2
  const shown = folded ? drinks.slice(0, SHELF_PEEK) : drinks
  return (
    <section className="shelf" id={id}>
      <div className="shelf-head">
        <h2>{title} <small className="shelf-count">{drinks.length}</small></h2>
        <p>{sub}</p>
      </div>
      <motion.ul className="grid" layout>
        <AnimatePresence initial={false}>
          {shown.map((d, i) => (
            <motion.li
              key={d.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <DrinkCard drink={d} tilt={i % 3 === 0 ? -1.2 : i % 3 === 1 ? 0.8 : -0.4} onOpen={onOpen} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {folded && (
        <button className="shelf-more" onClick={() => setOpen(true)}>
          Show all {drinks.length} <span aria-hidden="true">↓</span>
        </button>
      )}
      {collapse && open && drinks.length > SHELF_PEEK + 2 && (
        <button className="shelf-more less" onClick={() => { setOpen(false); document.getElementById(id)?.scrollIntoView({ block: 'start' }) }}>
          Show fewer <span aria-hidden="true">↑</span>
        </button>
      )}
    </section>
  )
}

function DrinkCard({ drink, tilt, onOpen }) {
  const orderAhead = drink.ingredients.some(([id]) => INGREDIENTS[id].where === 'online')
  return (
    // A real link (so search engines can follow it to /d/<id>/), opened in place on a plain click
    <a
      className="card"
      href={`/d/${drink.id}/`}
      style={{ '--drink': drink.color, '--drink2': drink.color2, '--tilt': `${tilt}deg` }}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        onOpen(drink.id)
      }}
    >
      <span className="card-art">
        <PourStage drink={drink} mode="static" />
        <span className={`sticker ${latin(drink.sticker) ? `latin ${drink.sticker}` : ''}`}>{drink.sticker}</span>
      </span>
      <span className="card-body">
        <span className="card-name">{drink.name}</span>
        <span className="card-line">{drink.line}</span>
        <span className="flavor-strip" aria-label={FLAVOR_AXES.map((a) => `${a.label} ${drink.flavor[a.key]}/5`).join(', ')}>
          {FLAVOR_AXES.map((a) => (
            <span key={a.key} title={`${a.label} ${drink.flavor[a.key]}/5`}>
              <i style={{ height: `${(drink.flavor[a.key] / 5) * 100}%`, background: a.color }} />
              <small>{a.label === 'Spirit-forward' ? 'Strong' : a.label}</small>
            </span>
          ))}
        </span>
        <span className="card-meta">
          {spiritLabel(drink) && <span className="spirit">{spiritLabel(drink)}</span>}
          <span>{drink.time} min</span>
          <span className={`lvl lvl-${drink.level.toLowerCase()}`}>{drink.level}</span>
          {orderAhead && <span className="warn">Order ahead</span>}
        </span>
      </span>
    </a>
  )
}

function Welcome({ onYes, onNo }) {
  return (
    <motion.div className="gate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        className="gate-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gate-q"
        initial={{ scale: 0.9, rotate: -2 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
      >
        <p className="gate-hi">चलो, party!</p>
        <h2 id="gate-q">Need help planning a party?</h2>
        <p>Tell us what’s in the bar, or what you’re in the mood for. We’ll pick the drinks and write the shopping list.</p>
        <div className="gate-btns">
          <button className="big-btn" onClick={onYes} autoFocus>Yes, help me plan</button>
          <button className="ghost-btn" onClick={onNo}>Just browsing</button>
        </div>
        <p className="gate-legal">For people of legal drinking age where they live. Please drink responsibly.</p>
      </motion.div>
    </motion.div>
  )
}
