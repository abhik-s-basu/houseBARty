// The host's final party menu: pick drinks from our catalog, add drinks of your own (a name and
// what goes in it, drawn as a glass on the spot), then share the menu as a picture.
import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import PourStage from './PourStage.jsx'
import { Tile } from './Planner.jsx'
import { Field, Label, Switch, Chip } from './PartyBits.jsx'
import { DRINKS } from '../data/drinks.js'
import {
  MENU_MAX, OWN, OWN_GLASSES, OWN_COLOURS, readRecipe, ownDrink,
} from '../lib/partyMenu.js'

const GARNISH_LABELS = {
  lime: 'Lime', lemon: 'Lemon', orange: 'Orange', mint: 'Mint', chilli: 'Chilli', cinnamon: 'Cinnamon', star: 'Star anise',
  cherry: 'Cherry', mango: 'Mango', pineapple: 'Pineapple', watermelon: 'Watermelon', guava: 'Guava', kiwi: 'Kiwi',
  cucumber: 'Cucumber', grapefruit: 'Grapefruit', basil: 'Basil', curry: 'Curry leaf', rosemary: 'Rosemary', flower: 'Petals',
  anar: 'Anar', paan: 'Paan', beans: 'Coffee beans', pista: 'Pista', dust: 'A dusting', marshmallow: 'Marshmallow',
}
const COMMON_GARNISH = ['lime', 'orange', 'mint', 'chilli', 'cherry', 'pineapple', 'cinnamon', 'flower']
const COLOUR_NAMES = ['Mango', 'Sunset', 'Rose', 'Jamun', 'Red', 'Blue', 'Teal', 'Green', 'Cola', 'Clear']

// A drink on the menu. Ours open the recipe; the host's own show what's in them.
export function MenuTile({ d, onOpen, note }) {
  if (!d.own) return <Tile d={d} note={note} onOpen={onOpen} />
  return (
    <li>
      <div className="pt pt-own" style={{ '--drink': d.color, '--drink2': d.color2 }}>
        <span className="pt-art"><PourStage drink={d} mode="static" /></span>
        <span className="pt-body">
          <b>{d.name}</b>
          <small>{d.line}</small>
          <span className="pt-spirit pt-house">House special</span>
          {note && <span className="pt-need">{note}</span>}
        </span>
      </div>
    </li>
  )
}

// "Kabir, Meera + 2 are up for it", from the guests who picked this drink
export function keenLine(d, guests) {
  const who = guests.filter((g) => g.status !== 'out' && g.pk?.includes(d.key)).map((g) => (g.host ? 'You' : g.name.split(' ')[0]))
  if (!who.length) return ''
  const shown = who.slice(0, 2).join(', ')
  return `${who.length > 2 ? `${shown} + ${who.length - 2}` : shown} ${who.length === 1 && who[0] !== 'You' ? 'is' : 'are'} up for it`
}

// For guests: the host's menu, tap the drinks you're up for
export function PickMenu({ drinks, picked, onToggle, onOpen }) {
  return (
    <ul className="pt-grid pr-picks">
      {drinks.map((d) => {
        const on = picked.includes(d.key)
        return (
          <li key={d.key} className={on ? 'on' : ''}>
            <button type="button" className="pr-pick" aria-pressed={on} onClick={() => onToggle(d.key)} style={{ '--drink': d.color, '--drink2': d.color2 }}>
              <span className="pt-art"><PourStage drink={d} mode="static" /></span>
              <span className="pt-body">
                <b>{d.name}</b>
                <small>{d.own ? d.line : `${d.level} · ${d.time} min`}</small>
                <span className="pr-pick-say">{on ? '✓ Count me in' : 'I’m up for this'}</span>
              </span>
            </button>
            {!d.own && <button type="button" className="pr-pick-recipe" onClick={() => onOpen(d.id)} aria-label={`Recipe for ${d.name}`}>Recipe</button>}
          </li>
        )
      })}
    </ul>
  )
}

// On the host's page: the menu they've set, or the nudge to set one
export function FinalMenu({ p, plan, guests = [], busy, onBuild, onShare, onClear, onOpenDrink }) {
  if (!plan.final) {
    return (
      <section id="pr-final" className={`pr-final-cta${p.closed ? ' hot' : ''}`}>
        <h3>{p.closed ? 'RSVPs are closed. Time to set the menu.' : 'Lock in the menu'}</h3>
        <p>Pick drinks from our bar, add your own house specials, then send the menu to the group as a picture.</p>
        <div className="pr-final-glasses" aria-hidden="true">
          {plan.auto.slice(0, 4).map((d) => <span key={d.id} style={{ '--d2': d.color2 }}><PourStage drink={d} mode="static" /></span>)}
        </div>
        <button className="big-btn" onClick={onBuild}>Make the party menu</button>
      </section>
    )
  }
  return (
    <section id="pr-final" className="pr-final">
      <h3>Your party menu <small>{p.menuOut ? 'Guests can see it' : 'Only you see it till you switch on “Show guests the menu”'}</small></h3>
      {p.menuOut && <p className="pr-helper pr-keen">{keenSummary(plan.final, guests)}</p>}
      <ul className="pt-grid">{plan.final.map((d) => <MenuTile key={d.id} d={d} note={keenLine(d, guests)} onOpen={onOpenDrink} />)}</ul>
      <div className="pr-btns pr-final-btns">
        <button className="ss-btn img" onClick={onShare}>Share the menu<small>A picture for WhatsApp and Insta</small></button>
        <button className="ss-btn" onClick={onBuild}>Change the menu</button>
        <button className="ss-btn" disabled={busy} onClick={onClear}>Use the suggested menu instead<small>It follows the RSVPs again</small></button>
      </div>
    </section>
  )
}

// "6 of 9 guests have picked. Most wanted: Kokum Cooler (4)."
function keenSummary(drinks, guests) {
  const coming = guests.filter((g) => !g.host && g.status !== 'out')
  const picked = coming.filter((g) => g.pk?.length)
  if (!picked.length) return 'Guests can tap the drinks they’re up for. Send the menu to the group to get picks in.'
  const count = (d) => guests.filter((g) => g.status !== 'out' && g.pk?.includes(d.key)).length
  const most = Math.max(...drinks.map(count))
  const top = drinks.filter((d) => count(d) === most).map((d) => d.name)
  const names = top.length > 2 ? `${top.slice(0, 2).join(', ')} and ${top.length - 2} more` : top.join(' and ')
  return `${picked.length} of ${coming.length} guests have picked. Most wanted: ${names} (${most}${top.length > 1 ? ' each' : ''}).`
}

const blankOwn = () => ({ n: '', t: '', g: 'highball', c: OWN_COLOURS[0][0], i: [], x: [], r: '' })

// The full-screen menu maker
export function MenuBuilder({ p, plan, busy, onSave, onClose, onOpenDrink }) {
  const [items, setItems] = useState(() => p.menu?.length ? p.menu : plan.auto.map((d) => d.id))
  const [tab, setTab] = useState('bar')
  const [q, setQ] = useState('')
  const [all, setAll] = useState(false)
  const [show, setShow] = useState(true)
  // The drink of your own being made or changed; `at` is its place on the menu when changing one
  const [own, setOwn] = useState(blankOwn)
  const [at, setAt] = useState(-1)
  // The look follows the recipe until the host picks something themselves
  const [touched, setTouched] = useState({})

  const full = items.length >= MENU_MAX
  const byId = useMemo(() => new Map(DRINKS.map((d) => [d.id, d])), [])
  const chosen = items.map((x, k) => (typeof x === 'string' ? byId.get(x) : ownDrink(x, k))).filter(Boolean)
  const picked = new Set(items.filter((x) => typeof x === 'string'))

  const suggested = useMemo(() => {
    const seen = new Set()
    return [...plan.auto, ...(plan.drinks || [])].filter((d) => !seen.has(d.id) && seen.add(d.id))
  }, [plan])
  const needle = q.trim().toLowerCase()
  const list = needle
    ? DRINKS.filter((d) => `${d.name} ${d.line} ${(d.spirits || []).join(' ')}`.toLowerCase().includes(needle))
    : all ? DRINKS : suggested.slice(0, 12)

  const toggle = (id) => setItems((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : xs.length >= MENU_MAX ? xs : [...xs, id]))
  const remove = (k) => { setItems((xs) => xs.filter((_, j) => j !== k)); if (k === at) { setAt(-1); setOwn(blankOwn()); setTouched({}) } }
  const up = (k) => setItems((xs) => { const c = [...xs];[c[k - 1], c[k]] = [c[k], c[k - 1]]; return c })

  // Typing the recipe redraws the drink, except the parts the host picked by hand
  function write(patch) {
    setOwn((o) => {
      const next = { ...o, ...patch }
      const read = readRecipe(next.t, next.n)
      return {
        ...next,
        i: read.i,
        g: touched.g ? next.g : read.g,
        c: touched.c ? next.c : read.c,
        x: touched.x ? next.x : read.x,
        r: touched.r ? next.r : read.r,
      }
    })
  }
  const pick = (patch) => { setTouched((t) => ({ ...t, ...Object.fromEntries(Object.keys(patch).map((k) => [k, true])) })); setOwn((o) => ({ ...o, ...patch })) }

  const name = own.n.trim()
  const clash = name && items.some((x, k) => k !== at && (typeof x === 'string' ? byId.get(x)?.name : x.n)?.toLowerCase() === name.toLowerCase())
  const ownOk = /\p{L}/u.test(name) && !clash && (at >= 0 || !full)

  function addOwn() {
    if (!ownOk) return
    const item = { ...own, n: name }
    setItems((xs) => (at >= 0 ? xs.map((x, k) => (k === at ? item : x)) : [...xs, item]))
    setOwn(blankOwn())
    setTouched({})
    setAt(-1)
  }
  // A drink typed in but not yet added still makes it onto the menu
  const withDraft = () => {
    if (tab !== 'own' || !ownOk) return items
    const item = { ...own, n: name }
    return at >= 0 ? items.map((x, k) => (k === at ? item : x)) : [...items, item]
  }
  function editOwn(k) {
    setOwn({ ...blankOwn(), ...items[k] })
    setTouched({ g: true, c: true, x: true, r: true })
    setAt(k)
    setTab('own')
    document.querySelector('.pr-mb .pl-wrap')?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const preview = ownDrink(own.n ? own : { ...own, n: 'Your drink' }, 'new')
  const garnishChips = [...new Set([...own.x, ...COMMON_GARNISH, ...readRecipe(own.t).x])]

  return (
    <motion.div className="planner pr-edit pr-mb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Make the party menu">
      <div className="pl-bar">
        <span className="pl-brand">The party menu</span>
        <button className="close pl-close" onClick={onClose} aria-label="Close">✕</button>
      </div>
      <div className="pl-wrap">
        <h3 className="pl-sub pr-mb-h">On the menu <small>{items.length} of {MENU_MAX}</small></h3>
        {chosen.length === 0
          ? <p className="pr-helper">Nothing yet. Pick from our bar or add your own below.</p>
          : (
            <ol className="pr-mb-list">
              {chosen.map((d, k) => (
                <li key={`${d.id}-${k}`} className={k === at ? 'on' : ''} style={{ '--d2': d.color2 }}>
                  <span className="pr-mb-art"><PourStage drink={d} mode="static" /></span>
                  <span className="pr-mb-name"><b>{d.name}</b><small>{d.own ? `Your own · ${d.line}` : 'From our bar'}</small></span>
                  <span className="pr-mb-acts">
                    {k > 0 && <button type="button" onClick={() => up(k)} aria-label={`Move ${d.name} up`}>↑</button>}
                    {d.own
                      ? <button type="button" onClick={() => editOwn(k)} aria-label={`Change ${d.name}`}>Edit</button>
                      : <button type="button" onClick={() => onOpenDrink(d.id)} aria-label={`See the recipe for ${d.name}`}>Recipe</button>}
                    <button type="button" onClick={() => remove(k)} aria-label={`Take ${d.name} off the menu`}>✕</button>
                  </span>
                </li>
              ))}
            </ol>
          )}
        {chosen.length > 0 && <p className="pr-helper">The first three go on the invite card.</p>}

        <div className="pr-mb-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'bar'} className={tab === 'bar' ? 'on' : ''} onClick={() => setTab('bar')}>From our bar</button>
          <button role="tab" aria-selected={tab === 'own'} className={tab === 'own' ? 'on' : ''} onClick={() => setTab('own')}>Add your own</button>
        </div>

        {tab === 'bar' && (
          <div className="pr-mb-bar">
            <input className="pr-input" type="search" placeholder="Search 120+ drinks: mojito, gin, jamun…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search drinks" />
            {!needle && <p className="pr-helper">{all ? 'Every drink we have.' : 'Picked for this party from the RSVPs.'}</p>}
            {full && <p className="pr-helper pr-warn">The menu’s full at {MENU_MAX}. Take one off to add another.</p>}
            <ul className="pr-mb-pick">
              {list.map((d) => {
                const on = picked.has(d.id)
                return (
                  <li key={d.id}>
                    <button type="button" className={`pr-mb-drink${on ? ' on' : ''}`} aria-pressed={on} disabled={!on && full} onClick={() => toggle(d.id)} style={{ '--d2': d.color2 }}>
                      <span className="pr-mb-art"><PourStage drink={d} mode="static" /></span>
                      <span className="pr-mb-name"><b>{d.name}</b><small>{d.level} · {(d.spirits || []).join(', ') || 'no spirit'}</small></span>
                      <span className="pr-mb-tick" aria-hidden="true">{on ? '✓' : '+'}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {needle && list.length === 0 && <p className="pr-helper">Nothing called that. Add it as your own instead.</p>}
            {!needle && !all && <button type="button" className="shelf-more" onClick={() => setAll(true)}>Show all {DRINKS.length} drinks</button>}
          </div>
        )}

        {tab === 'own' && (
          <div className="pr-mb-own">
            <div className="pr-mb-stage">
              <span className="pr-mb-big" style={{ '--d2': preview.color2 }}><PourStage drink={preview} mode="static" /></span>
              <b>{own.n.trim() || 'Your drink'}</b>
              <small>{preview.names.length ? preview.line : 'Type the recipe and we’ll draw it'}</small>
            </div>
            <div className="pr-mb-fields">
              <Field label="Name it" value={own.n} max={OWN.name} placeholder="e.g. Kokum Cooler" error={clash ? 'That one’s already on the menu.' : ''} onChange={(n) => write({ n })} />
              <div className="pr-field">
                <Label htmlFor="pr-recipe" optional>What goes in it?</Label>
                <textarea id="pr-recipe" className="pr-input pr-recipe" rows={3} value={own.t} maxLength={OWN.text} placeholder="e.g. 60 ml vodka, kokum syrup, soda, lots of mint, chaat masala on the rim" onChange={(e) => write({ t: e.target.value })} />
                <p className="pr-helper">We draw the drink from this. Guests see the drink, not your recipe.</p>
              </div>
              <div className="pr-mb-look">
                <Label>Glass</Label>
                <div className="pl-chipset">
                  {OWN_GLASSES.map(([g, label]) => <Chip key={g} on={own.g === g} onClick={() => pick({ g })}>{label}</Chip>)}
                </div>
                <Label>Colour</Label>
                <div className="pr-swatches">
                  {OWN_COLOURS.map(([c, c2], k) => (
                    <button key={c} type="button" className={own.c === c ? 'on' : ''} aria-pressed={own.c === c} aria-label={COLOUR_NAMES[k]} title={COLOUR_NAMES[k]} style={{ background: `linear-gradient(180deg, ${c2}, ${c})` }} onClick={() => pick({ c })} />
                  ))}
                </div>
                <Label>On top <small>up to two</small></Label>
                <div className="pl-chipset">
                  {garnishChips.map((x) => {
                    const on = own.x.includes(x)
                    return <Chip key={x} on={on} onClick={() => pick({ x: on ? own.x.filter((y) => y !== x) : [...own.x, x].slice(-OWN.garnish) })}>{GARNISH_LABELS[x]}</Chip>
                  })}
                  <Chip on={!!own.r} onClick={() => pick({ r: own.r ? '' : own.t.match(/chil/i) ? 'chilli' : 'salt' })}>Salt rim</Chip>
                </div>
              </div>
              <div className="pr-row">
                <button type="button" className="big-btn" disabled={!ownOk} onClick={addOwn}>{at >= 0 ? 'Save this drink' : 'Add to the menu'}</button>
                {at >= 0 && <button type="button" className="ghost-btn pr-light" onClick={() => { setAt(-1); setOwn(blankOwn()); setTouched({}) }}>Cancel</button>}
              </div>
              {full && at < 0 && <p className="pr-helper pr-warn">The menu’s full at {MENU_MAX}. Take one off to add another.</p>}
            </div>
          </div>
        )}

        <div className="pr-switches pr-mb-show">
          <Switch label="Show guests the menu" note="They see it on the party page and the invite." on={show} onChange={setShow} />
        </div>
      </div>
      <div className="pl-nav">
        <button className="ghost-btn" onClick={onClose}>Cancel</button>
        <button className="big-btn pl-share" disabled={!withDraft().length || busy} onClick={() => onSave({ menu: withDraft(), menuOut: show })}>{busy ? 'Saving…' : 'Save and share'}</button>
      </div>
    </motion.div>
  )
}
