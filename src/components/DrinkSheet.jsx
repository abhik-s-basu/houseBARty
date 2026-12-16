import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import confetti from 'canvas-confetti'
import PourStage from './PourStage.jsx'
import FlavourRadar from './FlavourRadar.jsx'
import { INGREDIENTS, PREP, WHERE } from '../data/ingredients.js'
import { CITIES } from '../data/drinks.js'
import { VIDEOS } from '../data/videos.js'
import { scaled, shoppingText } from '../lib/amounts.js'
import { stepPrompt } from '../lib/higgsfield.js'

const STEP_MS = 3000

export default function DrinkSheet({ drink, crew, zero, city, onClose, onCrew }) {
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(!reduce)
  const [tab, setTab] = useState('make')
  const [toast, setToast] = useState('')
  const closeRef = useRef(null)
  const touch = useRef(null)
  const last = drink.steps.length - 1
  const video = VIDEOS[drink.id]?.[step]

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (!playing || video) return
    if (step >= last) {
      setPlaying(false)
      cheers(drink)
      return
    }
    const t = setTimeout(() => setStep((s) => s + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [playing, step, video])

  function go(dir) {
    setPlaying(false)
    setStep((s) => Math.min(last, Math.max(0, s + dir)))
  }

  function replay() {
    setStep(0)
    setPlaying(true)
  }

  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2200)
  }

  async function copy(text, msg) {
    try {
      await navigator.clipboard.writeText(text)
      flash(msg)
    } catch {
      flash('Could not reach the clipboard. Select the text and copy it yourself.')
    }
  }

  const prep = drink.prep.map((id) => PREP[id])
  const swaps = drink.ingredients.filter(([id]) => INGREDIENTS[id].swap)
  const orderAhead = drink.ingredients.some(([id]) => INGREDIENTS[id].where === 'online')

  return (
    <motion.div
      className="sheet-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.article
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        style={{ '--drink': drink.color, '--drink2': drink.color2 }}
        initial={reduce ? false : { y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0, transition: { duration: 0.2 } }}
        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
      >
        <button ref={closeRef} className="close" onClick={onClose} aria-label="Close recipe">✕</button>

        {/* Stage */}
        <section
          className="sheet-stage"
          aria-label="Step-by-step animation"
          onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }}
          onTouchEnd={(e) => {
            if (!touch.current) return
            const dx = e.changedTouches[0].clientX - touch.current.x
            const dy = e.changedTouches[0].clientY - touch.current.y
            touch.current = null
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
          }}
        >
          <div className="stage-wrap">
            {video ? (
              <video
                key={video}
                className="stage-video"
                src={video}
                autoPlay
                muted
                playsInline
                onEnded={() => step < last && playing && setStep((s) => s + 1)}
              />
            ) : (
              <PourStage drink={drink} step={step} />
            )}
          </div>
          <div className="caption" aria-live="polite">
            <span className="caption-num">{step + 1}/{drink.steps.length}</span>
            <p>{drink.steps[step].t}</p>
          </div>
          <div className="transport">
            <button onClick={() => go(-1)} disabled={step === 0} aria-label="Previous step">←</button>
            {playing ? (
              <button className="play" onClick={() => setPlaying(false)}>Pause</button>
            ) : step === last ? (
              <button className="play" onClick={replay}>Play again</button>
            ) : (
              <button className="play" onClick={() => setPlaying(true)}>Play</button>
            )}
            <button onClick={() => go(1)} disabled={step === last} aria-label="Next step">→</button>
          </div>
          <div className="progress" aria-hidden="true">
            {drink.steps.map((_, i) => (
              <span key={i} className={i < step ? 'done' : i === step ? 'now' : ''}>
                {i === step && playing && !video && <motion.i key={step} initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: STEP_MS / 1000, ease: 'linear' }} />}
              </span>
            ))}
          </div>
          <p className="swipe-hint" aria-hidden="true">Swipe the glass to move between steps</p>
        </section>

        {/* Details */}
        <section className="sheet-body">
          <header className="sheet-head">
            <span className={`sticker ${drink.sticker === 'classic' ? 'latin' : ''}`}>{drink.sticker}</span>
            <h2 id="sheet-title">{drink.name}{zero && <small> zero-proof</small>}</h2>
            <p className="line">{drink.line}</p>
            <ul className="facts">
              <li>{drink.time} min</li>
              <li>{drink.level}</li>
              {drink.batch && <li>Batches well</li>}
              {orderAhead && <li className="warn">Order a day ahead</li>}
            </ul>
          </header>

          <div className="tabs" role="tablist" aria-label="Recipe sections">
            {[
              ['make', 'Steps'],
              ['buy', <>Shopping<span className="tab-extra"> list</span></>],
              ['taste', 'Flavour'],
            ].map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>

          {tab === 'make' && (
            <div className="panel">
              {prep.length > 0 && (
                <div className="prep">
                  <h3>Before guests arrive</h3>
                  <ul>
                    {prep.map((p) => (
                      <li key={p.name}>
                        <strong>{p.name}</strong> <span className="time">{p.time}</span>
                        <p>{p.how}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <ol className="steps">
                {drink.steps.map((s, i) => (
                  <li key={i} className={i === step ? 'now' : i < step ? 'done' : ''}>
                    <button className="step-btn" onClick={() => { setPlaying(false); setStep(i) }}>
                      <span className="num">{i + 1}</span>
                      <span>{s.t}</span>
                    </button>
                    <button
                      className="prompt-btn"
                      onClick={() => copy(stepPrompt(drink, i), `Step ${i + 1} video prompt copied`)}
                      title="Copy a Higgsfield prompt that films this step"
                    >
                      Copy video prompt
                    </button>
                  </li>
                ))}
              </ol>
              {drink.batchTip && (
                <div className="tip">
                  <h3>Making a jug?</h3>
                  <p>{drink.batchTip}</p>
                </div>
              )}
            </div>
          )}

          {tab === 'buy' && (
            <div className="panel">
              <div className="crew-mini" role="radiogroup" aria-label="How many people">
                <span>Drinks for</span>
                {crew.options.map((c) => (
                  <button key={c.id} role="radio" aria-checked={crew.id === c.id} className={crew.id === c.id ? 'on' : ''} onClick={() => onCrew(c.id)}>
                    {c.label}
                  </button>
                ))}
              </div>
              <p className="scale-note">One round for {crew.serves}. Planning a second round? Double the list, and the ice.</p>
              <ul className="ings">
                {drink.ingredients.map((row) => {
                  const ing = INGREDIENTS[row[0]]
                  const amt = scaled(row, crew.serves)
                  const off = zero && ing.spirit
                  return (
                    <li key={row[0]} className={off ? 'off' : ''}>
                      <span className="where" style={{ background: WHERE[ing.where].color }} title={WHERE[ing.where].label}>
                        {WHERE[ing.where].short}
                      </span>
                      <span className="ing-name">
                        <span className="nm">{ing.name}</span>
                        {off && <em>{ing.zero}</em>}
                        {!off && ing.note && <small>{ing.note}</small>}
                      </span>
                      <span className="amt">
                        {off ? '—' : amt.main}
                        {!off && amt.hint && <small>{amt.hint}</small>}
                      </span>
                    </li>
                  )
                })}
              </ul>
              {swaps.length > 0 && (
                <div className="swaps">
                  <h3>Can’t find it?</h3>
                  <ul>
                    {swaps.map(([id]) => (
                      <li key={id}><strong>{INGREDIENTS[id].name}</strong> → {INGREDIENTS[id].swap}</li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="city-note">{CITIES[city].spirits}</p>
              <button
                className="big-btn"
                onClick={() => copy(shoppingText(drink, crew.serves, zero, CITIES[city].name), 'List copied. Paste it in the group chat.')}
              >
                Copy list for WhatsApp
              </button>
            </div>
          )}

          {tab === 'taste' && (
            <div className="panel">
              <FlavourRadar drink={drink} />
            </div>
          )}
        </section>

        {toast && (
          <motion.div className="toast" role="status" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            {toast}
          </motion.div>
        )}
      </motion.article>
    </motion.div>
  )
}

function cheers(drink) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  confetti({
    particleCount: 90,
    spread: 75,
    origin: { x: 0.28, y: 0.55 },
    colors: [drink.color, drink.color2, '#FFB627', '#FF3D8B', '#1FBF75'],
    zIndex: 1000,
  })
}
