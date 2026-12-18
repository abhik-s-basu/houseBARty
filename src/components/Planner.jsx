import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import PourStage from './PourStage.jsx'
import { CREW, FLAVOR_AXES } from '../data/drinks.js'
import { INGREDIENTS, SPIRITS, WHERE, BAR_SPIRITS } from '../data/ingredients.js'
import { buildPlan, spiritLabel } from '../lib/match.js'
import { stripPlan } from '../lib/share.js'
import { createParty, rememberHost, errorText } from '../lib/party.js'
import ThemePicker from './ThemePicker.jsx'
import { suggestTheme } from '../data/inviteThemes.js'
import { cleanText, cleanMap, hasLetter, partyTitle, parseDmy, typeDmy, LIMITS } from '../lib/partyRules.js'
import { Field, Label, Switch, Chip, NamesBox } from './PartyBits.jsx'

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
  [4, '4 rounds', 'A long night'],
  [5, '5 rounds', 'Till the sun comes up'],
]

// "Just the drinks": the booze question, then these, ending on the plan
const FLOWS = {
  have: ['spirits', 'mixers', 'crew', 'result'],
  buy: ['style', 'spirit', 'effort', 'crew', 'result'],
}

// "Plan + invite the gang": the invite first, then the booze question, then these. No crew size
// (the RSVPs give the headcount) and no result screen (the party page shows the menu).
const INVITE = ['who', 'when', 'look', 'ask']
const ROOM_FLOWS = {
  have: ['spirits', 'mixers', 'rounds'],
  buy: ['style', 'spirit', 'effort', 'rounds'],
  byob: ['spirits', 'mixers', 'rounds'],
}

const TIMES = [['19:00', '7 pm'], ['20:00', '8 pm'], ['21:00', '9 pm'], ['22:00', '10 pm']]

const localToday = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const toggle = (list = [], v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

export default function Planner({ initial, crewId, onClose, onOpenDrink, onShare, onPlan }) {
  const [a, setA] = useState(() => ({ m: null, s: [], x: ['ice'], v: [], sp: [], e: 'Medium', st: 'mix', c: crewId, r: 2, gp: false, ...initial }))
  // intent: 'drinks' (menu and list only) or 'invite' (a party room). bz: who is getting the booze.
  const [intent, setIntent] = useState(initial ? 'drinks' : null)
  const [bz, setBz] = useState(initial?.m || null)
  const [fromPlan, setFromPlan] = useState(false)
  const [inv, setInvState] = useState({ name: '', occasion: '', title: '', own: false, theme: null, date: '', time: '', other: false, where: 'My home', map: '', ask: { drinks: true, arrive: true, plus: true }, open: true, list: [], showNames: true })
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  // A shared plan link opens straight on its result: the booze question, then the flow
  const [i, setI] = useState(() => (initial ? FLOWS[initial.m].length : -1))
  const [dir, setDir] = useState(1)
  const top = useRef(null)
  const steps = !intent ? []
    : intent === 'invite' ? (fromPlan ? INVITE : [...INVITE, 'booze', ...(bz ? ROOM_FLOWS[bz] : [])])
    : ['booze', ...(a.m ? FLOWS[a.m] : [])]
  const screen = i < 0 ? 'intro' : steps[i]
  const dots = steps.filter((x) => x !== 'result')
  const plan = useMemo(() => (screen === 'result' ? buildPlan(a) : null), [screen, a])
  const setInv = (patch) => setInvState((x) => ({ ...x, ...patch }))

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
  const pickIntent = (what) => { setIntent(what); setFromPlan(false); setErr(''); setDir(1); setI(0) }
  const pickBooze = (what) => {
    setBz(what)
    // BYOB works like "I have the booze": the host's bottles now, the guests' bottles as they RSVP
    setA((x) => ({ ...x, m: what === 'byob' ? 'have' : what, gp: what === 'buy' && intent === 'invite' && inv.ask.drinks && x.sp.length === 0, d: undefined }))
    go(i + 1)
  }
  const startOver = () => { setA((x) => ({ ...x, m: null, d: undefined })); setIntent(null); setBz(null); setFromPlan(false); setErr(''); go(-1) }
  // From a finished plan: keep the drinks answers, just ask about the invite
  const makeParty = () => { setBz(a.m); setFromPlan(true); setIntent('invite'); setErr(''); setDir(1); setI(0) }
  const back = () => {
    setErr('')
    if (fromPlan && i === 0) { setFromPlan(false); setIntent('drinks'); setDir(-1); setI(FLOWS[a.m].length); return }
    go(i - 1)
  }

  const name = cleanText(inv.name, LIMITS.name)
  const nameOk = hasLetter(name)
  // The date is typed as dd/mm/yyyy; dateYmd is null until it is a full, real date
  const dateYmd = parseDmy(inv.date)
  const datePast = !!dateYmd && dateYmd < localToday()
  const dateBad = dateYmd === null && inv.date.length === 10
  const mapBad = cleanMap(inv.map) === null
  // The invite design: a guess from the date and occasion until the host picks one
  const theme = inv.theme || suggestTheme({ date: dateYmd || '', occasion: inv.occasion })
  const title = partyTitle({ name: name || 'Your name', occasion: cleanText(inv.occasion, LIMITS.occasion), title: inv.own ? cleanText(inv.title, LIMITS.title) : '' })
  const canNext =
    screen === 'who' ? nameOk
    : screen === 'when' ? dateYmd !== null && !datePast && !mapBad
    : screen === 'ask' ? inv.open || inv.list.length > 0
    : screen === 'spirits' ? bz === 'byob' || a.s.length > 0
    : true
  const isLast = intent === 'invite' && screen !== 'booze' && i === steps.length - 1 && (fromPlan || !!bz)

  async function create() {
    setBusy(true)
    setErr('')
    try {
      const { id, hostKey } = await createParty({
        name, occasion: inv.occasion, title: inv.own ? inv.title : '', theme, date: dateYmd || '', time: inv.time, where: inv.where, map: inv.map,
        ask: inv.ask, open: inv.open, list: inv.open ? [] : inv.list, showNames: inv.showNames,
        booze: bz,
        plan: a.m === 'buy' ? { m: 'buy', v: a.v, sp: a.sp, e: a.e, st: a.st, r: a.r, gp: !!a.gp } : { m: 'have', s: a.s, x: a.x, r: a.r },
      })
      rememberHost(id, hostKey)
      // The host key rides after the #, which browsers never send to any server
      location.assign(`/p/${id}#host=${hostKey}&new=1`)
    } catch (e) {
      setErr(errorText(e))
      setBusy(false)
    }
  }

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
        {dots.length > 0 && screen !== 'result' && screen !== 'intro' && (
          <ol className="pl-dots" aria-label={`Step ${i + 1} of ${dots.length}`}>
            {dots.map((f, n) => <li key={f} className={n < i ? 'done' : n === i ? 'now' : ''} />)}
          </ol>
        )}
        <button className="close pl-close" onClick={onClose} aria-label="Close planner">✕</button>
      </div>

      <div className="pl-wrap">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.section
            key={screen + a.m + intent}
            className={`pl-screen pl-${screen}`}
            custom={dir}
            initial={{ opacity: 0, x: 40 * dir }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 * dir, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          >
            {screen === 'intro' && <Intro onPick={pickIntent} />}

            {screen === 'who' && (
              <Q title="Whose party is it?" sub="This goes on the invite. Only your name is a must.">
                <div className="pr-form">
                  <Field
                    label="Your name" value={inv.name} placeholder="Type your name" max={LIMITS.name} autoFocus
                    onChange={(v) => { setInv({ name: v }); setTouched(true) }}
                    error={touched && !nameOk ? 'Add a name so friends know whose party it is.' : ''}
                  />
                  <Field label="What’s the occasion?" optional value={inv.occasion} placeholder="e.g. birthday, NYE" max={LIMITS.occasion} onChange={(v) => setInv({ occasion: v })} />
                  <div className="pr-says">
                    <small>Your invite will say</small>
                    <span className="pr-title-card">{title}</span>
                  </div>
                  {inv.own
                    ? <Field label="Party title" optional value={inv.title} placeholder="e.g. Riya & Kabir’s houseBARty" max={LIMITS.title} onChange={(v) => setInv({ title: v })} />
                    : <button type="button" className="pr-link" onClick={() => setInv({ own: true })}>Write your own title</button>}
                </div>
              </Q>
            )}

            {screen === 'when' && (
              <Q title="When and where?" sub="Skip anything you haven’t decided. You can change it later.">
                <div className="pr-form">
                  <Field
                    label="Date" optional inputMode="numeric" value={inv.date} placeholder="dd/mm/yyyy" max={10}
                    onChange={(v) => setInv({ date: typeDmy(v) })}
                    error={datePast ? 'That date’s gone. Pick today or later.' : dateBad ? 'That’s not a real date. Type it as dd/mm/yyyy.' : ''}
                  />
                  <div className="pr-block">
                    <Label optional>Time</Label>
                    <div className="pl-chipset">
                      {TIMES.map(([v, text]) => (
                        <Chip key={v} on={!inv.other && inv.time === v} onClick={() => setInv({ other: false, time: !inv.other && inv.time === v ? '' : v })}>{text}</Chip>
                      ))}
                      <Chip on={inv.other} onClick={() => setInv({ other: !inv.other, time: '' })}>Other</Chip>
                    </div>
                    {inv.other && <input type="time" className="pr-input pr-time" aria-label="Start time" value={inv.time} onChange={(e) => setInv({ time: e.target.value })} />}
                  </div>
                  <Field label="Where?" optional value={inv.where} placeholder={`e.g. ${name ? `${name}’s` : 'My'} place, Bandra`} max={LIMITS.where} helper="Anyone with the invite sees this." onChange={(v) => setInv({ where: v })} />
                  <Field
                    label="Google Maps link" optional type="url" inputMode="url" value={inv.map} placeholder="Paste a Google Maps link" max={LIMITS.map}
                    helper="Only guests who RSVP see the map. In Google Maps: Share → Copy link."
                    error={mapBad ? 'That’s not a Google Maps link. Paste one from Google Maps, or leave it empty.' : ''}
                    onChange={(v) => setInv({ map: v })}
                  />
                </div>
              </Q>
            )}

            {screen === 'look' && (
              <Q title="Pick your invite card" sub="This is the picture that goes out on WhatsApp with the link. You can change it later.">
                <ThemePicker
                  party={{ name: name || 'Your name', occasion: cleanText(inv.occasion, LIMITS.occasion), title: inv.own ? cleanText(inv.title, LIMITS.title) : '', date: dateYmd || '', time: inv.time, where: inv.where, booze: bz }}
                  value={theme}
                  onChange={(t) => setInv({ theme: t })}
                />
              </Q>
            )}

            {screen === 'ask' && (
              <Q title="What should guests tell you?" sub="We always ask their name. Everything else is your call, and guests can skip it too.">
                <div className="pr-switches">
                  <Switch label="What they’re drinking" note="So the menu fits the crowd." on={inv.ask.drinks} onChange={(v) => setInv({ ask: { ...inv.ask, drinks: v } })} />
                  <Switch label="When they’re coming" note="So you know when to start the first round." on={inv.ask.arrive} onChange={(v) => setInv({ ask: { ...inv.ask, arrive: v } })} />
                  <Switch label="If they’re bringing anyone" note="Up to 3 plus-ones each." on={inv.ask.plus} onChange={(v) => setInv({ ask: { ...inv.ask, plus: v } })} />
                </div>
                <h3 className="pl-sub">Who can RSVP?</h3>
                <div className="pl-options pr-two">
                  <button className={`pl-opt ${inv.open ? 'on' : ''}`} aria-pressed={inv.open} onClick={() => setInv({ open: true })}>
                    <b>Anyone with the link</b><small>Friends can forward it.</small>
                  </button>
                  <button className={`pl-opt ${!inv.open ? 'on' : ''}`} aria-pressed={!inv.open} onClick={() => setInv({ open: false })}>
                    <b>Only my guest list</b><small>You add the names. Nobody else can join.</small>
                  </button>
                </div>
                {!inv.open && <NamesBox names={inv.list} onChange={(list) => setInv({ list })} />}
                <div className="pr-switches pr-gap">
                  <Switch label="Show who’s coming to guests" note="First names only, like “Riya, Kabir + 6 more are in”." on={inv.showNames} onChange={(v) => setInv({ showNames: v })} />
                </div>
              </Q>
            )}

            {screen === 'booze' && <Booze invite={intent === 'invite'} onPick={pickBooze} />}

            {screen === 'rounds' && (
              <Q title="How many rounds?" sub="Two suits most parties. The headcount comes from your RSVPs.">
                <div className="pl-options pl-rounds" role="radiogroup" aria-label="Rounds">
                  {ROUND_OPTS.map(([n, label, note]) => (
                    <button key={n} role="radio" aria-checked={a.r === n} className={`pl-opt ${a.r === n ? 'on' : ''}`} onClick={() => set({ r: n })}>
                      <b>{label}</b><small>{note}</small>
                    </button>
                  ))}
                </div>
              </Q>
            )}

            {screen === 'spirits' && (
              <Q
                title={bz === 'byob' ? 'What are you bringing?' : 'What’s in the bar?'}
                sub={bz === 'byob' ? 'Your bottles. Guests add theirs when they RSVP.' : 'Tap every bottle you’ve got, even the half-finished ones.'}
              >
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
                      <button key={s.key} className={`pl-opt ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set({ sp: toggle(a.sp, s.key), gp: false })}>
                        <b>{s.label}</b>
                      </button>
                    )
                  })}
                  <button className={`pl-opt ${a.sp.length === 0 && !a.gp ? 'on' : ''}`} aria-pressed={a.sp.length === 0 && !a.gp} onClick={() => set({ sp: [], gp: false })}>
                    <b>Surprise me</b>
                  </button>
                  {intent === 'invite' && inv.ask.drinks && (
                    <button className={`pl-opt ${a.gp ? 'on' : ''}`} aria-pressed={!!a.gp} onClick={() => set({ sp: [], gp: true })}>
                      <b>Let my guests pick</b><small>We’ll go with what most people choose.</small>
                    </button>
                  )}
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

            {screen === 'result' && plan && (
              <section className="pr-upsell">
                <div>
                  <h3>Calling people over?</h3>
                  <p>Turn this into an invite. Every RSVP keeps the menu and the list right.</p>
                </div>
                <button className="big-btn" onClick={makeParty}>Make it a party →</button>
              </section>
            )}

            {err && <p className="pr-error pr-alert" role="alert">{err}</p>}
          </motion.section>
        </AnimatePresence>
      </div>

      {screen !== 'intro' && (
        <div className="pl-nav">
          <button className="ghost-btn" onClick={back}>← Back</button>
          {screen === 'result' ? (
            <>
              <button className="ghost-btn" onClick={startOver}>Start over</button>
              <button className="big-btn pl-share" onClick={() => onShare(plan)}>Share this plan</button>
            </>
          ) : screen === 'booze' ? null : isLast ? (
            <button className="big-btn pl-share" disabled={!canNext || busy} onClick={create}>
              {busy ? 'Making your invite…' : 'Create my invite'}
            </button>
          ) : (
            <button className="big-btn" disabled={!canNext} onClick={() => { if (screen === 'who') setTouched(true); go(i + 1) }}>
              {steps[i + 1] === 'result' ? 'Show my plan' : 'Next'}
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
      <p className="pl-lede">Drinks menu, shopping list, recipes. Add an invite if you’re calling people over.</p>
      <div className="pl-pick">
        <button className="pl-door buy" onClick={() => onPick('invite')}>
          <span className="pl-new">New</span>
          <b>Plan + invite the gang</b>
          <small>One link for everyone. Every RSVP keeps the menu and the shopping list right.</small>
        </button>
        <button className="pl-door have" onClick={() => onPick('drinks')}>
          <b>Just the drinks</b>
          <small>Menu, shopping list and recipes. No invites, no fuss.</small>
        </button>
      </div>
    </div>
  )
}

// Who is getting the booze. BYOB is only offered when there are guests to bring bottles.
function Booze({ invite, onPick }) {
  return (
    <div className="pl-intro">
      <h2>{invite ? 'Now, the booze situation.' : 'First, the booze situation.'}</h2>
      <p className="pl-lede">This decides what we ask next.</p>
      <div className={`pl-pick ${invite ? 'pl-pick3' : ''}`}>
        <button className="pl-door have" onClick={() => onPick('have')}>
          <b>I’ve got the booze</b>
          <small>Tell us what’s in the bar. We’ll tell you what to make.</small>
        </button>
        <button className="pl-door buy" onClick={() => onPick('buy')}>
          <b>I need to buy it</b>
          <small>Tell us the vibe. We’ll pick the drinks and write the list.</small>
        </button>
        {invite && (
          <button className="pl-door byob" onClick={() => onPick('byob')}>
            <b>Everyone brings a bottle</b>
            <small>BYOB. Tell us what you’ve got. The menu grows as guests bring theirs.</small>
          </button>
        )}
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

export function Tile({ d, note, onOpen }) {
  return (
    <li>
      <button className="pt" style={{ '--drink': d.color, '--drink2': d.color2 }} onClick={() => onOpen(d.id)}>
        <span className="pt-art"><PourStage drink={d} mode="static" /></span>
        <span className="pt-body">
          <b>{d.name}</b>
          <small>{d.level} · {d.time} min</small>
          {spiritLabel(d) && <span className="pt-spirit">{spiritLabel(d)}</span>}
          {note && <span className="pt-need">{note}</span>}
        </span>
      </button>
    </li>
  )
}

export const names = (ids) => ids.map((id) => INGREDIENTS[id].name.toLowerCase()).join(', ')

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

export function Tips({ tips, extra }) {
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
