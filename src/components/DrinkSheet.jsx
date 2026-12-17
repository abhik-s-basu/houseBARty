import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import confetti from 'canvas-confetti'
import PourStage from './PourStage.jsx'
import FlavourRadar from './FlavourRadar.jsx'
import { INGREDIENTS, PREP, WHERE } from '../data/ingredients.js'
import { VIDEOS } from '../data/videos.js'
import { scaled, shoppingText } from '../lib/amounts.js'
import { drinkUrl, drinkText, copyText, sendWhatsApp, isPhone, canShareFiles } from '../lib/share.js'
import { WaIcon } from './ShareSheet.jsx'
import CardMaker from './CardMaker.jsx'

const STEP_MS = 3000

export default function DrinkSheet({ drink, crew, onClose, onCrew, onShare }) {
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(!reduce)
  const [tab, setTab] = useState('make')
  const [toast, setToast] = useState('')
  const [card, setCard] = useState(null)
  const [withImage] = useState(() => isPhone() && canShareFiles())
  const closeRef = useRef(null)
  const touch = useRef(null)
  const last = drink.steps.length - 1
  const video = VIDEOS[drink.id]?.[step]

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => {
      if (document.querySelector('.ss')) return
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
      // Let the last bar fill, then stop
      cheers(drink)
      const t = setTimeout(() => setPlaying(false), STEP_MS)
      return () => clearTimeout(t)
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
    flash((await copyText(text)) ? msg : 'Could not reach the clipboard. Select the text and copy it yourself.')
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
              <span key={i} className={i < step || (step === last && !playing) ? 'done' : i === step ? 'now' : ''}>
                {i === step && playing && !video && <motion.i key={step} initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: STEP_MS / 1000, ease: 'linear' }} />}
              </span>
            ))}
          </div>
          <p className="swipe-hint" aria-hidden="true">Swipe the glass to move between steps</p>
        </section>

        {/* Details */}
        <section className="sheet-body">
          <header className="sheet-head">
            <span className={`sticker ${/^[a-z]/i.test(drink.sticker) ? `latin ${drink.sticker}` : ''}`}>{drink.sticker}</span>
            <h2 id="sheet-title">{drink.name}</h2>
            <p className="line">{drink.line}</p>
            <ul className="facts">
              <li>{drink.time} min</li>
              <li>{drink.level}</li>
              {drink.batch && <li>Batches well</li>}
              {orderAhead && <li className="warn">Order a day ahead</li>}
            </ul>
            <div className="share-row">
              <button
                className="share-btn wa"
                onClick={() => {
                  const how = sendWhatsApp({ blob: card, name: `${drink.id}.png`, text: drinkText(drink) })
                  if (how === 'copied-too') flash('Message copied too. If only the picture arrives, paste it as the caption.')
                }}
              >
                <WaIcon /> WhatsApp
              </button>
              <button className="share-btn" onClick={() => copy(drinkUrl(drink), 'Link copied')}>Copy link</button>
              <button className="share-btn card-btn" onClick={onShare}>Share card</button>
            </div>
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
              <details className="recipe-drop">
                <summary>
                  <span className="rd-title">Full recipe</span>
                  <span className="rd-sub">{drink.steps.length} steps · tap one to play it</span>
                  <span className="rd-chev" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                </summary>
                <ol className="steps">
                  {drink.steps.map((s, i) => (
                    <li key={i} className={i === step ? 'now' : i < step ? 'done' : ''}>
                      <button className="step-btn" onClick={() => { setPlaying(false); setStep(i) }}>
                        <span className="num">{i + 1}</span>
                        <span>{s.t}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </details>
              <button className="copy-recipe" onClick={() => copy(drinkText(drink), 'Recipe copied. Paste it anywhere.')}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" strokeWidth="2.4" /></svg>
                Copy recipe
              </button>
              <div className="tip">
                <h3><span className="sticker tip-sticker">जुगाड़</span> Jugaad</h3>
                <p>{drink.jugaad}</p>
                {drink.batchTip && (
                  <>
                    <h3 className="tip-jug">Making a jug?</h3>
                    <p>{drink.batchTip}</p>
                  </>
                )}
              </div>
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
                  return (
                    <li key={row[0]}>
                      <span className="where" style={{ background: WHERE[ing.where].color }} title={WHERE[ing.where].label}>
                        {WHERE[ing.where].short}
                      </span>
                      <span className="ing-name">
                        <span className="nm">{ing.name}{ing.optional && <small> (optional)</small>}</span>
                        {ing.note && <small>{ing.note}</small>}
                      </span>
                      <span className="amt">
                        {amt.main}
                        {amt.hint && <small>{amt.hint}</small>}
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
              <p className="city-note">Spirits come from a licensed liquor shop. Quick-commerce apps don’t sell alcohol in most cities.</p>
              <button
                className="big-btn"
                onClick={() => copy(shoppingText(drink, crew.serves), 'List copied. Paste it in the group chat.')}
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

        {withImage && <CardMaker kind="drink" drink={drink} onBlob={setCard} delay={700} />}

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
