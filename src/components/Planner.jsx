import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import PourStage from './PourStage.jsx'
import { CREW, FLAVOR_AXES } from '../data/drinks.js'
import { INGREDIENTS, SPIRITS, WHERE, BAR_SPIRITS } from '../data/ingredients.js'
import { buildPlan } from '../lib/match.js'
import { stripPlan } from '../lib/share.js'

const MIXER_GROUPS = [
  ['Fizz', ['soda', 'tonic', 'grapefruitTonic', 'cola', 'lemonSoda', 'gingerAle', 'gingerBeer']],
  ['Fresh stuff', ['lime', 'mint', 'ice', 'greenChilli', 'ginger', 'basil', 'curryLeaves', 'cucumber', 'kiwi', 'anar', 'apple', 'orange']],
  ['Juices', ['orangeJuice', 'guava', 'mangoJuice', 'pineappleJuice', 'cranberry', 'appleJuice', 'pomegranate', 'coconutWater', 'watermelon']],
  ['Syrups & desi', ['jamunSyrup', 'kalaKhatta', 'kokum', 'roseSyrup', 'aamPanna', 'jaljeera', 'thandai', 'imli', 'coconutCream', 'paan', 'gulkand']],
  ['Dairy & sweet', ['cream', 'fullCreamMilk', 'darkChocolate']],
]

const STYLES = [
  ['desi', 'Desi twists', 'Jamun, kokum, aam panna, chai'],
  ['classic', 'Classics', 'Mojito, margarita, mule'],
  ['mule', 'Mules', 'Any spirit, lime, ginger beer'],
  ['winter', 'Winter warmers', 'Toddies, mulled wine, hot chocolate'],
  ['call', 'Easy highballs', 'One spirit, one mixer'],
  ['mix', 'A bit of everything', 'We’ll mix it up'],
]

const EFFORT = [
  ['Easy', 'Keep it easy', 'Pour, stir, serve. You’re hosting too.'],
  ['Medium', 'Bit of effort', 'Some shaking, a syrup made in the afternoon.'],
  ['Hard', 'Impress me', 'Foams, sours and the showstoppers.'],
]

const ROUND_OPTS = [
  [1, '1 round', 'A quick drink before heading out'],
  [2, '2 rounds', 'The usual house party'],
  [3, '3 rounds', 'Going late'],
]

const FLOWS = {
  have: ['spirits', 'mixers', 'crew', 'result'],
  buy: ['style', 'spirit', 'effort', 'crew', 'result'],
}

const toggle = (list = [], v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

export default function Planner({ initial, crewId, onClose, onOpenDrink, onShare, onPlan }) {
  const [a, setA] = useState(() => ({ m: null, s: [], x: ['ice'], v: [], sp: [], e: 'Medium', st: 'mix', c: crewId, r: 2, ...initial }))
  const [i, setI] = useState(() => (initial ? FLOWS[initial.m].length - 1 : -1))
  const [dir, setDir] = useState(1)
  const top = useRef(null)
  const flow = a.m ? FLOWS[a.m] : []
  const screen = i < 0 ? 'intro' : flow[i]
  const plan = useMemo(() => (screen === 'result' ? buildPlan(a) : null), [screen, a])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !document.querySelector('.sheet, .ss')) onClose() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  // Keep the address bar in step, so a reload or a copied link lands on the same plan
  useEffect(() => { onPlan(plan ? stripPlan(plan) : null) }, [plan])

  useEffect(() => { top.current?.scrollTo({ top: 0 }) }, [i])

  const set = (patch) => setA((x) => ({ ...x, ...patch, d: undefined }))
  const go = (n) => { setDir(n > i ? 1 : -1); setI(n) }
  const start = (m) => { setA((x) => ({ ...x, m, d: undefined })); setDir(1); setI(0) }

  const canNext = screen !== 'spirits' || a.s.length > 0

  return (
    <motion.div
      className="planner"
      ref={top}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      role="dialog"
      aria-modal="true"
      aria-label="Party planner"
    >
      <div className="pl-bar">
        <span className="pl-brand">Party planner</span>
        {flow.length > 0 && screen !== 'result' && (
          <ol className="pl-dots" aria-label={`Question ${i + 1} of ${flow.length - 1}`}>
            {flow.slice(0, -1).map((f, n) => <li key={f} className={n < i ? 'done' : n === i ? 'now' : ''} />)}
          </ol>
        )}
        <button className="close pl-close" onClick={onClose} aria-label="Close planner">✕</button>
      </div>

      <div className="pl-wrap">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.section
            key={screen + a.m}
            className={`pl-screen pl-${screen}`}
            custom={dir}
            initial={{ opacity: 0, x: 40 * dir }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 * dir, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          >
            {screen === 'intro' && <Intro onPick={start} />}

            {screen === 'spirits' && (
              <Q title="What’s in the bar?" sub="Tap every bottle you’ve got, even the half-finished ones.">
                <Chips ids={BAR_SPIRITS} on={a.s} onToggle={(id) => set({ s: toggle(a.s, id) })} />
              </Q>
            )}

            {screen === 'mixers' && (
              <Q title="And the mixers?" sub="What’s in the fridge and the kitchen. Kala namak, sugar and spices are assumed.">
                {MIXER_GROUPS.map(([label, ids]) => (
                  <div key={label} className="pl-group">
                    <h3>{label}</h3>
                    <Chips ids={ids} on={a.x} onToggle={(id) => set({ x: toggle(a.x, id) })} />
                  </div>
                ))}
              </Q>
            )}

            {screen === 'style' && (
              <Q title="What kind of cocktails?" sub="Pick a style, then add a flavour or two if you like.">
                <div className="pl-options">
                  {STYLES.map(([id, label, note]) => (
                    <button key={id} className={`pl-opt ${a.st === id ? 'on' : ''}`} aria-pressed={a.st === id} onClick={() => set({ st: id })}>
                      <b>{label}</b><small>{note}</small>
                    </button>
                  ))}
                </div>
                <h3 className="pl-sub">Flavours the crowd likes <span>(optional)</span></h3>
                <div className="chips pl-chips">
                  {FLAVOR_AXES.map((ax) => {
                    const on = a.v.includes(ax.key)
                    return (
                      <button key={ax.key} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} style={{ '--c': ax.color }} onClick={() => set({ v: toggle(a.v, ax.key) })}>
                        <b>{ax.vibe}</b>{ax.vibe !== ax.label && <> {ax.label.toLowerCase()}</>}
                      </button>
                    )
                  })}
                </div>
              </Q>
            )}

            {screen === 'spirit' && (
              <Q title="Which spirit?" sub="Pick one or two. Fewer bottles, less to buy.">
                <div className="pl-options pl-spirits">
                  {SPIRITS.map((s) => {
                    const on = a.sp.includes(s.key)
                    return (
                      <button key={s.key} className={`pl-opt ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set({ sp: toggle(a.sp, s.key) })}>
                        <b>{s.label}</b>
                      </button>
                    )
                  })}
                  <button className={`pl-opt ${a.sp.length === 0 ? 'on' : ''}`} aria-pressed={a.sp.length === 0} onClick={() => set({ sp: [] })}>
                    <b>Surprise me</b>
                  </button>
                </div>
              </Q>
            )}

            {screen === 'effort' && (
              <Q title="How much effort?" sub="Be honest. Nobody wants to be stuck shaking drinks all night.">
                <div className="pl-options pl-effort">
                  {EFFORT.map(([id, label, note]) => (
                    <button key={id} className={`pl-opt ${a.e === id ? 'on' : ''}`} aria-pressed={a.e === id} onClick={() => set({ e: id })}>
                      <b>{label}</b><small>{note}</small>
                    </button>
                  ))}
                </div>
              </Q>
            )}

            {screen === 'crew' && (
              <Q title="How many people?" sub="And how many drinks each. Two rounds suits most parties.">
                <div className="pl-options pl-crew">
                  {CREW.map((c) => (
                    <button key={c.id} className={`pl-opt ${a.c === c.id ? 'on' : ''}`} aria-pressed={a.c === c.id} onClick={() => set({ c: c.id })}>
                      <b className="pl-big">{c.label}</b><small>{c.note}</small>
                    </button>
                  ))}
                </div>
                <h3 className="pl-sub">Rounds</h3>
                <div className="pl-options pl-rounds" role="radiogroup" aria-label="Rounds">
                  {ROUND_OPTS.map(([n, label, note]) => (
                    <button key={n} role="radio" aria-checked={a.r === n} className={`pl-opt ${a.r === n ? 'on' : ''}`} onClick={() => set({ r: n })}>
                      <b>{label}</b><small>{note}</small>
                    </button>
                  ))}
                </div>
              </Q>
            )}

            {screen === 'result' && plan && (
              a.m === 'have'
                ? <HaveResult plan={plan} onOpenDrink={onOpenDrink} />
                : <BuyResult plan={plan} onOpenDrink={onOpenDrink} />
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      {screen !== 'intro' && (
        <div className="pl-nav">
          <button className="ghost-btn" onClick={() => go(i - 1)}>← Back</button>
          {screen === 'result' ? (
            <>
              <button className="ghost-btn" onClick={() => { setA((x) => ({ ...x, m: null, d: undefined })); go(-1) }}>Start over</button>
              <button className="big-btn pl-share" onClick={() => onShare(plan)}>Share this plan</button>
            </>
          ) : (
            <button className="big-btn" disabled={!canNext} onClick={() => go(i + 1)}>
              {flow[i + 1] === 'result' ? 'Show my plan' : 'Next'}
            </button>
          )}
        </div>
      )}
    </motion.div>
  )
}

function Intro({ onPick }) {
  return (
    <div className="pl-intro">
      <p className="pl-hi">चलो, party!</p>
      <h2>Let’s plan your party.</h2>
      <p className="pl-lede">A few quick taps and you’ll have a drinks menu, a shopping list and recipes to share with the group.</p>
      <div className="pl-pick">
        <button className="pl-door have" onClick={() => onPick('have')}>
          <b>I already have the booze</b>
          <small>Tell us what’s in the bar. We’ll tell you what to make.</small>
        </button>
        <button className="pl-door buy" onClick={() => onPick('buy')}>
          <b>I need to buy it</b>
          <small>Tell us the vibe. We’ll pick the drinks and write the list.</small>
        </button>
      </div>
    </div>
  )
}

function Q({ title, sub, children }) {
  return (
    <>
      <h2 className="pl-q">{title}</h2>
      <p className="pl-qsub">{sub}</p>
      {children}
    </>
  )
}

function Chips({ ids, on, onToggle }) {
  return (
    <div className="pl-chipset">
      {ids.map((id) => {
        const sel = on.includes(id)
        return (
          <button key={id} className={`pl-chip ${sel ? 'on' : ''}`} aria-pressed={sel} onClick={() => onToggle(id)}>
            {sel && <span aria-hidden="true">✓ </span>}{INGREDIENTS[id].name}
          </button>
        )
      })}
    </div>
  )
}

function Tile({ d, note, onOpen }) {
  return (
    <li>
      <button className="pt" style={{ '--drink': d.color, '--drink2': d.color2 }} onClick={() => onOpen(d.id)}>
        <span className="pt-art"><PourStage drink={d} mode="static" /></span>
        <span className="pt-body">
          <b>{d.name}</b>
          <small>{d.level} · {d.time} min</small>
          {note && <span className="pt-need">{note}</span>}
        </span>
      </button>
    </li>
  )
}

const names = (ids) => ids.map((id) => INGREDIENTS[id].name.toLowerCase()).join(', ')

const READY_PEEK = 12

function HaveResult({ plan, onOpenDrink }) {
  const { ready, almost, buy } = plan.inv
  const [allReady, setAllReady] = useState(false)
  const ownedFams = [...new Set(plan.s.map((id) => INGREDIENTS[id].spirit).filter(Boolean))]
  const tips = SPIRITS.filter((s) => ownedFams.includes(s.key))
  return (
    <div className="pl-result">
      <p className="pl-hi">Party for {plan.crew.label}</p>
      <h2 className="pl-q">
        {ready.length ? <>You can make <mark>{ready.length}</mark> drink{ready.length === 1 ? '' : 's'} right now.</> : <>Almost there. A quick-app order sorts it.</>}
      </h2>

      {ready.length > 0 && (
        <section>
          <h3>Ready to pour</h3>
          <ul className="pt-grid">{(allReady ? ready : ready.slice(0, READY_PEEK)).map(({ d }) => <Tile key={d.id} d={d} onOpen={onOpenDrink} />)}</ul>
          {ready.length > READY_PEEK && !allReady && (
            <button className="shelf-more" onClick={() => setAllReady(true)}>Show all {ready.length}</button>
          )}
        </section>
      )}

      {almost.length > 0 && (
        <section>
          <h3>One quick-app order away <span className="where" style={{ background: WHERE.qc.color }}>10–15 min</span></h3>
          <ul className="pt-grid">
            {almost.slice(0, 9).map(({ d, missing }) => <Tile key={d.id} d={d} note={`Need ${names(missing)}`} onOpen={onOpenDrink} />)}
          </ul>
        </section>
      )}

      {buy.length > 0 && (
        <section>
          <h3>Worth buying a bottle</h3>
          <ul className="pl-unlocks">
            {buy.map(({ id, drinks }) => (
              <li key={id}>
                <span className="where" style={{ background: WHERE.liquor.color }}>Liquor shop</span>
                <b>{INGREDIENTS[id].name}</b>
                <span>unlocks {drinks.map((x) => x.d.name).join(', ')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Tips tips={tips} extra={`One 750 ml bottle makes about 12 to 16 drinks. For ${plan.r} round${plan.r > 1 ? 's' : ''} with ${plan.crew.serves} people, that’s ${plan.r * plan.crew.serves} drinks.`} />
    </div>
  )
}

function BuyResult({ plan, onOpenDrink }) {
  const { groups } = plan.shop
  return (
    <div className="pl-result">
      <p className="pl-hi">Party for {plan.crew.label}</p>
      <h2 className="pl-q">Here’s the menu.</h2>
      {plan.drinks.length === 0 ? (
        <p className="pl-qsub">Nothing fits all of that. Go back and pick another spirit or more effort.</p>
      ) : (
        <>
          <section>
            <ul className="pt-grid">{plan.drinks.map((d) => <Tile key={d.id} d={d} onOpen={onOpenDrink} />)}</ul>
          </section>
          <section className="pl-shop">
            <h3>Shopping list <small>{plan.r} round{plan.r > 1 ? 's' : ''} for {plan.crew.serves}, split across the menu</small></h3>
            {['liquor', 'qc', 'online', 'kitchen'].map((k) => groups[k]?.length > 0 && (
              <div key={k} className="pl-shop-group">
                <span className="where" style={{ background: WHERE[k].color }}>{WHERE[k].label}</span>
                <ul>
                  {groups[k].map((x) => (
                    <li key={x.id}><span>{x.name}</span><b>{x.main}{x.hint && <small> {x.hint}</small>}</b></li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
          <Tips tips={plan.tips} />
        </>
      )}
    </div>
  )
}

function Tips({ tips, extra }) {
  if (!tips.length && !extra) return null
  return (
    <section className="pl-tips">
      <h3>Bartender tips</h3>
      <ul>
        {tips.map((t) => <li key={t.key}><b>{t.label}:</b> {t.tip}</li>)}
        {extra && <li>{extra}</li>}
      </ul>
    </section>
  )
}
