import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import PourStage from './components/PourStage.jsx'
import DrinkSheet from './components/DrinkSheet.jsx'
import { DRINKS, FLAVOR_AXES, CREW, CITIES } from './data/drinks.js'
import { INGREDIENTS, WHERE } from './data/ingredients.js'

const save = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage unavailable */ }
}
const stored = (k, d) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d }
}

export default function App() {
  const [crewId, setCrewId] = useState(() => stored('hb-crew', 'squad'))
  const [city, setCity] = useState(() => stored('hb-city', 'delhi'))
  const [zero, setZero] = useState(() => stored('hb-zero', false))
  const [vibes, setVibes] = useState([])
  const [openId, setOpenId] = useState(() => location.hash.slice(1) || null)
  const [aged, setAged] = useState(() => stored('hb-age', false))

  useEffect(() => save('hb-crew', crewId), [crewId])
  useEffect(() => save('hb-city', city), [city])
  useEffect(() => save('hb-zero', zero), [zero])

  useEffect(() => {
    const onHash = () => setOpenId(location.hash.slice(1) || null)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const crew = { ...CREW.find((c) => c.id === crewId), options: CREW }
  const open = DRINKS.find((d) => d.id === openId)

  const openDrink = (id) => { location.hash = id }
  const close = () => {
    try { history.replaceState(null, '', location.pathname + location.search) } catch { location.hash = '' }
    setOpenId(null)
  }

  const toggleVibe = (k) => setVibes((v) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]))

  const matches = useMemo(() => {
    const list = DRINKS.filter((d) => vibes.every((k) => d.flavor[k] >= 3))
    return list
      .map((d) => ({ d, score: vibes.reduce((s, k) => s + d.flavor[k], 0) }))
      .sort((a, b) => b.score - a.score)
      .map((x) => x.d)
  }, [vibes])

  const desi = matches.filter((d) => d.category === 'desi')
  const classic = matches.filter((d) => d.category === 'classic')

  return (
    <>
      <a className="skip" href="#menu">Skip to the drinks</a>
      <header className="top">
        <a className="wordmark" href="#" onClick={(e) => { e.preventDefault(); close(); scrollTo({ top: 0, behavior: 'smooth' }) }}>
          house<b>BAR</b>ty
        </a>
        <div className="top-controls">
          <label className="city">
            <span className="sr">City</span>
            <select value={city} onChange={(e) => setCity(e.target.value)}>
              {Object.entries(CITIES).map(([id, c]) => <option key={id} value={id}>{c.name}</option>)}
            </select>
          </label>
          <button className={`zero ${zero ? 'on' : ''}`} aria-pressed={zero} onClick={() => setZero(!zero)}>
            <span className="knob" aria-hidden="true" />
            Zero-proof
          </button>
        </div>
      </header>

      <Hero crewId={crewId} setCrewId={setCrewId} vibes={vibes} toggleVibe={toggleVibe} onOpen={openDrink} />

      <main id="menu" className="menu">
        <AnimatePresence initial={false}>
          {matches.length === 0 && (
            <motion.div className="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p>Nothing ticks every box. Drop a vibe to see more.</p>
              <button className="big-btn" onClick={() => setVibes([])}>Clear vibes</button>
            </motion.div>
          )}
        </AnimatePresence>

        {desi.length > 0 && (
          <Shelf title="Desi house-party hits" sub="Built from things you can buy at a kirana, a quick-commerce app and a liquor shop." drinks={desi} onOpen={openDrink} zero={zero} />
        )}
        {classic.length > 0 && (
          <Shelf title="Classics, India edition" sub="The ones everyone knows, with swaps for the bottles you can’t find here." drinks={classic} onOpen={openDrink} zero={zero} />
        )}

        <section className="where-key" aria-label="Where to buy">
          <h2>Where it all comes from</h2>
          <ul>
            {Object.entries(WHERE).map(([k, w]) => (
              <li key={k}>
                <span className="where" style={{ background: w.color }}>{w.short}</span>
                <span>{k === 'qc' && 'Mixers, juice, mint, nimbu, ice. Delivered in 10–15 minutes.'}
                  {k === 'liquor' && CITIES[city].spirits}
                  {k === 'online' && 'Jamun and kokum syrups. Order a day or two before the party.'}
                  {k === 'kitchen' && 'Kala namak, jeera, chaat masala and the syrups you make at home.'}</span>
              </li>
            ))}
          </ul>
          <p className="bitters">No Angostura? None of these recipes need it. The chai syrup’s laung and elaichi, a pinch of kala namak, or an orange peel do the same job.</p>
        </section>
      </main>

      <footer className="foot">
        <p><strong>Drink responsibly.</strong> {CITIES[city].age} Don’t drink and drive; book the cab before the second round.</p>
        <p className="small">Availability and prices checked December 2026 and they change often, so confirm in your app with your pincode.</p>
      </footer>

      <AnimatePresence>
        {open && (
          <DrinkSheet key={open.id} drink={open} crew={crew} zero={zero} city={city} onClose={close} onCrew={setCrewId} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!aged && (
          <AgeGate
            city={city}
            onYes={() => { setAged(true); save('hb-age', true) }}
            onNo={() => { setAged(true); setZero(true); save('hb-age', true) }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function Hero({ crewId, setCrewId, vibes, toggleVibe, onOpen }) {
  const reduce = useReducedMotion()
  const featured = DRINKS[0]
  const n = featured.steps.length
  const [step, setStep] = useState(reduce ? n - 1 : 0)

  useEffect(() => {
    if (reduce) return
    const t = setTimeout(() => setStep((s) => (s + 1) % n), step === n - 1 ? 4200 : 2400)
    return () => clearTimeout(t)
  }, [step, reduce])

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>What are we pouring tonight?</h1>
        <p className="lede">House-party cocktails you can make from a quick-commerce order and one trip to the liquor shop. No fancy bitters needed.</p>

        <fieldset className="crew">
          <legend>How many people?</legend>
          <div className="crew-opts">
            {CREW.map((c) => (
              <label key={c.id} className={crewId === c.id ? 'on' : ''}>
                <input type="radio" name="crew" value={c.id} checked={crewId === c.id} onChange={() => setCrewId(c.id)} />
                <span className="crew-n">{c.label}</span>
                <span className="crew-note">{c.note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="vibes">
          <legend>Pick a vibe <span>(choose as many as you like)</span></legend>
          <div className="chips">
            {FLAVOR_AXES.map((ax) => {
              const on = vibes.includes(ax.key)
              return (
                <button
                  key={ax.key}
                  className={`chip ${on ? 'on' : ''}`}
                  aria-pressed={on}
                  style={{ '--c': ax.color }}
                  onClick={() => toggleVibe(ax.key)}
                >
                  {ax.vibe !== ax.label ? <><b>{ax.vibe}</b> {ax.label.toLowerCase()}</> : <b>{ax.label}</b>}
                </button>
              )
            })}
          </div>
        </fieldset>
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

function Shelf({ title, sub, drinks, onOpen, zero }) {
  return (
    <section className="shelf">
      <div className="shelf-head">
        <h2>{title}</h2>
        <p>{sub}</p>
      </div>
      <motion.ul className="grid" layout>
        <AnimatePresence initial={false}>
          {drinks.map((d, i) => (
            <motion.li
              key={d.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            >
              <DrinkCard drink={d} tilt={i % 3 === 0 ? -1.2 : i % 3 === 1 ? 0.8 : -0.4} onOpen={onOpen} zero={zero} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </section>
  )
}

function DrinkCard({ drink, tilt, onOpen, zero }) {
  const needs = [...new Set(drink.ingredients.map(([id]) => INGREDIENTS[id].where))]
    .filter((w) => !(zero && w === 'liquor'))
    .sort((a, b) => ['liquor', 'online', 'qc', 'kitchen'].indexOf(a) - ['liquor', 'online', 'qc', 'kitchen'].indexOf(b))
  return (
    <button className="card" style={{ '--drink': drink.color, '--drink2': drink.color2, '--tilt': `${tilt}deg` }} onClick={() => onOpen(drink.id)}>
      <span className="card-art">
        <PourStage drink={drink} mode="static" />
        <span className={`sticker ${drink.sticker === 'classic' ? 'latin' : ''}`}>{drink.sticker}</span>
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
          <span>{drink.time} min</span>
          <span className="lvl">{drink.level}</span>
          {needs.includes('online') && <span className="warn">Order ahead</span>}
        </span>
      </span>
    </button>
  )
}

function AgeGate({ city, onYes, onNo }) {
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
        <h2 id="gate-q">Are you of legal drinking age?</h2>
        <p>{CITIES[city].age}</p>
        <div className="gate-btns">
          <button className="big-btn" onClick={onYes} autoFocus>Yes, I am</button>
          <button className="ghost-btn" onClick={onNo}>No, show me mocktails</button>
        </div>
      </motion.div>
    </motion.div>
  )
}
