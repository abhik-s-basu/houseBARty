import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import PourStage from './PourStage.jsx'
import { DRINKS, SHELVES, shelfOf } from '../data/drinks.js'

const byId = Object.fromEntries(DRINKS.map((d) => [d.id, d]))
const GROUPS = [
  ['Desi counters', SHELVES.filter((s) => s.desi)],
  ['The rest of the bar', SHELVES.filter((s) => !s.desi)],
]

// The big "which counter?" picker at the top of the menu. Each tile fans out three of its
// drinks; picking one pours the tile full in that counter's colour and shows only that shelf.
// `pool` is the drinks left after the other filters, so the counts stay honest.
export default function ShelfPicker({ shelf, setShelf, pool, onSpin }) {
  const counts = pool.reduce((m, d) => ({ ...m, [shelfOf(d)]: (m[shelfOf(d)] || 0) + 1 }), {})
  const current = SHELVES.find((s) => s.id === shelf)
  return (
    <section className="picker" aria-label="Pick a counter">
      <div className="pk-head">
        <h2>Pick a counter</h2>
        <p aria-live="polite">{current ? <>Pouring from <b>{current.title}</b>.</> : 'Ten counters, one bar. Tap one to see only those drinks.'}</p>
        <div className="pk-actions">
          {current && <button className="pk-all" onClick={() => setShelf(null)}>All counters</button>}
          <SpinButton onSpin={onSpin} disabled={!pool.length} />
        </div>
      </div>
      {GROUPS.map(([label, list]) => (
        <div key={label} className="pk-group" role="group" aria-label={label}>
          <span className="pk-label">{label}</span>
          <div className="pk-row">
            {list.map((s) => {
              const n = counts[s.id] || 0
              const on = shelf === s.id
              return (
                <button
                  key={s.id}
                  className={`pk-tile${on ? ' on' : ''}${n ? '' : ' none'}${shelf && !on ? ' off' : ''}`}
                  style={{ '--c': s.color }}
                  aria-pressed={on}
                  aria-label={`${s.title}, ${n} drink${n === 1 ? '' : 's'}`}
                  onClick={() => setShelf(on ? null : s.id)}
                >
                  <span className="pk-fill" aria-hidden="true" />
                  <span className="pk-fan" aria-hidden="true">
                    {s.fan.map((id, i) => (
                      <span key={id} className="pk-glass" style={{ '--i': i - 1 }}>
                        <PourStage drink={byId[id]} mode="static" />
                      </span>
                    ))}
                  </span>
                  <span className={`pk-word${s.desi ? ' hi' : ''}`} aria-hidden="true">{s.word}</span>
                  <span className="pk-title" aria-hidden="true">{s.hint}</span>
                  <span className="pk-count" aria-hidden="true">{n}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </section>
  )
}

// "Can't decide?" The bottle spins and lands on a random drink from what's on show
function SpinButton({ onSpin, disabled }) {
  const reduce = useReducedMotion()
  const [turns, setTurns] = useState(0)
  const [busy, setBusy] = useState(false)
  const spin = () => {
    if (busy) return
    if (reduce) { onSpin(); return }
    setBusy(true)
    setTurns((t) => t + 2 + Math.random() * 2)
    setTimeout(() => { setBusy(false); onSpin() }, 1100)
  }
  return (
    <button className="pk-spin" onClick={spin} disabled={disabled} aria-label="Spin the bottle: open a random drink">
      <motion.svg
        viewBox="0 0 24 48"
        width="14"
        height="28"
        aria-hidden="true"
        animate={{ rotate: turns * 360 }}
        transition={{ duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <path d="M9 2h6v10c0 2 5 5 5 10v22a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V22c0-5 5-8 5-10z" fill="var(--pudina)" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="6.5" y="26" width="11" height="10" rx="2" fill="#fff" stroke="var(--ink)" strokeWidth="2" />
      </motion.svg>
      {busy ? 'Spinning…' : 'Spin the bottle'}
    </button>
  )
}
