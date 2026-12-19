// /p/<party-id>: one party. Guests see the invite and RSVP; the host (whoever holds the host
// key, on this phone or in their host link) sees who is coming, the menu and the shopping list.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import PourStage from './PourStage.jsx'
import DrinkSheet from './DrinkSheet.jsx'
import ShareSheet, { WaIcon } from './ShareSheet.jsx'
import ShareCard from './ShareCard.jsx'
import ThemeDeco, { nyYear } from './ThemeDeco.jsx'
import ThemePicker from './ThemePicker.jsx'
import Ticket from './Ticket.jsx'
import { FeedbackButton } from './Feedback.jsx'
import { Tile, Tips, names } from './Planner.jsx'
import { FinalMenu, MenuBuilder, MenuTile, PickMenu, keenLine } from './PartyMenu.jsx'
import { menuDrinks } from '../lib/partyMenu.js'
import { Field, Label, Switch, Chip, DrinkPrefs, NamesBox, DatePick, SpiritOffer, flip } from './PartyBits.jsx'
import { DRINKS, CREW } from '../data/drinks.js'
import { INGREDIENTS, WHERE } from '../data/ingredients.js'
import { roomName } from '../data/roomWords.js'
import { copyText, sendWhatsApp, waLink, cardBlob, isPhone, canShareFiles } from '../lib/share.js'
import { celebrate } from '../lib/celebrate.js'
import { themeOf, inviteSticker } from '../data/inviteThemes.js'
import {
  loadParty, saveParty, deleteParty, sendRsvp, changeRsvp, removeGuest, errorText,
  hostKeyFor, rememberHost, guestFor, rememberGuest, forgetParty,
  partyUrl, hostUrl, roomPlan, finalShop, goingLine, arriveText,
  inviteText, menuText, reminderText, hostLinkText, goingText, sorryText, googleCalendarUrl, downloadIcs,
} from '../lib/party.js'
import {
  LIMITS, GUEST_SPIRITS, BRING, offerOf, ARRIVE, cleanText, cleanMap, hasLetter, validTime,
  partyTitle, whereText, partyAt, fmtDate, fmtTime, boozeLabel, firstName,
} from '../lib/partyRules.js'


const label = (pairs, id) => pairs.find((x) => x[0] === id)?.[1] || id
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

export default function PartyRoom({ id }) {
  // A host link carries the key after the #. Keep it on this phone and take it out of the
  // address bar, so the address the host sees (and might copy) is the guests' link.
  const [hostKey, setHostKey] = useState(() => {
    const hash = new URLSearchParams(location.hash.slice(1))
    const fromLink = hash.get('host')
    if (fromLink) rememberHost(id, fromLink)
    return fromLink || hostKeyFor(id)
  })
  const [fresh] = useState(() => new URLSearchParams(location.hash.slice(1)).has('new'))
  const [party, setParty] = useState(null)
  const [state, setState] = useState('loading')
  const [openId, setOpenId] = useState(null)
  const [share, setShare] = useState(null)
  const [crewId, setCrewId] = useState('squad')

  async function load(quiet) {
    try {
      let p
      try {
        p = await loadParty(id, hostKey ? { hostKey } : { guest: guestFor(id) || undefined })
      } catch (e) {
        if (e.code !== 'not_host') throw e
        // An old or wrong host key: carry on as a guest
        forgetParty(id)
        setHostKey('')
        p = await loadParty(id, {})
      }
      setParty(p)
      setState('ok')
    } catch (e) {
      if (quiet) return
      setState(e.status === 404 ? 'missing' : 'error')
    }
  }

  useEffect(() => {
    if (location.hash) try { history.replaceState(null, '', location.pathname) } catch { /* ignore */ }
    document.title = 'Party · houseBARty'
    load()
  }, [])

  // Keep the page current while it is open: RSVPs for the host, the menu for guests
  useEffect(() => {
    if (state !== 'ok') return
    const t = setInterval(() => { if (!document.hidden) load(true) }, hostKey ? 20000 : 45000)
    return () => clearInterval(t)
  }, [state, hostKey])

  useEffect(() => { if (party) document.title = `${partyTitle(party)} · houseBARty` }, [party])
  useEffect(() => { if (fresh && state === 'ok') celebrate(themeOf(party)) }, [fresh, state])

  const room = roomName(id)
  // The menu RSVPs suggest (auto), and the host's own pick once they've made one (final).
  // plan.menu is whichever guests see, so the invite card and the guest page follow it.
  const plan = useMemo(() => {
    if (!party) return null
    const p = roomPlan(party)
    const final = menuDrinks(party.menu, DRINKS)
    return { ...p, auto: p.menu, final, menu: final || p.menu }
  }, [party])
  const open = DRINKS.find((d) => d.id === openId)
  const crew = { ...CREW.find((c) => c.id === crewId), options: CREW }

  return (
    <div className="planner pr-page">
      <div className="pl-bar">
        <a className="wordmark pr-word" href="/">house<b>BAR</b>ty</a>
        <span className="pr-bar-end">
          {room && <span className="pr-room" title={`Room ${room.latin}`}>Room · <i>{room.hindi}</i></span>}
          <FeedbackButton className="fb-icon" />
        </span>
      </div>

      <div className="pl-wrap">
        {state === 'loading' && <p className="pl-hi pr-loading">Loading the party…</p>}

        {state === 'missing' && (
          <div className="pl-intro">
            <p className="pl-hi">अरे!</p>
            <h2>Can’t find this party.</h2>
            <p className="pl-lede">It may have ended, or the link is off. Check with whoever sent it.</p>
            <p className="pr-row"><a className="big-btn" href="/#plan">Plan your own party →</a></p>
          </div>
        )}

        {state === 'error' && (
          <div className="pl-intro">
            <h2>Couldn’t load the party.</h2>
            <p className="pl-lede">Check your internet and try again.</p>
            <p className="pr-row"><button className="big-btn" onClick={() => { setState('loading'); load() }}>Try again</button></p>
          </div>
        )}

        {state === 'ok' && party && (party.host
          ? <HostPage p={party} plan={plan} hostKey={hostKey} fresh={fresh} room={room} onParty={setParty} onShare={setShare} onOpenDrink={setOpenId} />
          : <GuestPage p={party} plan={plan} onParty={setParty} onShare={setShare} onOpenDrink={setOpenId} />)}
      </div>

      <AnimatePresence>
        {open && <DrinkSheet key={open.id} drink={open} crew={crew} onClose={() => setOpenId(null)} onCrew={setCrewId} onShare={() => {}} />}
      </AnimatePresence>

      <AnimatePresence>
        {share && party && (
          <ShareSheet
            key="share"
            kind={share.kind}
            party={party}
            plan={plan}
            startFormat={share.format}
            title={share.kind === 'invite' ? 'the invite' : share.kind === 'partymenu' ? 'the menu' : 'that you’re going'}
            text={share.kind === 'invite' ? inviteText(party) : share.kind === 'partymenu' ? menuText(party, plan.menu) : goingText(party)}
            url={share.kind === 'going' ? location.origin : partyUrl(party.id)}
            fileName={share.kind === 'partymenu' ? 'housebarty-menu' : `housebarty-${share.kind}`}
            note={share.kind === 'invite'
              ? <>The WhatsApp message carries the date, the place and the RSVP link. For Instagram, pick <b>Insta story</b>, share the image, then add a <b>link sticker</b> with your invite link.</>
              : share.kind === 'partymenu'
                ? <>WhatsApp gets the menu picture with the drinks listed in the message. For Instagram, pick <b>Insta story</b> and share the image.</>
                : <>Pick <b>Insta story</b>, share the image and post it from Instagram.</>}
            onClose={() => setShare(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------- the facts on an invite ----------

function facts(p) {
  return [
    fmtDate(p.date),
    fmtTime(p.time),
    partyAt(p),
    p.hasMap && !p.map && 'Map after you RSVP',
    boozeLabel(p),
  ].filter(Boolean)
}

// ---------- guests ----------

function GuestPage({ p, plan, onParty, onShare, onOpenDrink }) {
  const me = p.me
  const [step, setStep] = useState(me ? 'done' : 'invite')
  const [f, setF] = useState(() => ({ status: '', name: '', plus: 0, sp: [], nd: false, any: false, v: [], bring: [], arrive: '', pk: [], ...me }))
  const [pickTime, setPickTime] = useState(() => validTime(me?.arrive || ''))
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (patch) => setF((x) => ({ ...x, ...patch }))
  const coming = f.status !== 'out'
  // Once the host's menu is out, guests tap the drinks they're up for
  const picking = !!(p.menuOut && plan.final)
  const hasMore = coming && (p.ask.drinks || p.ask.arrive || p.booze === 'byob' || picking)
  const [picks, setPicks] = useState(() => me?.pk || [])
  const [pickNote, setPickNote] = useState('')
  const pickTimer = useRef(null)
  // Picks on the party page save themselves, a moment after the last tap
  function togglePick(key) {
    const next = picks.includes(key) ? picks.filter((k) => k !== key) : [...picks, key]
    setPicks(next)
    setPickNote('Saving…')
    clearTimeout(pickTimer.current)
    pickTimer.current = setTimeout(async () => {
      try {
        onParty(await changeRsvp(p.id, me.gid, { guest: guestFor(p.id) }, { ...f, ...me, pk: next }))
        setF((x) => ({ ...x, pk: next }))
        setPickNote(`Saved. ${firstName(p.name)} can see it.`)
      } catch (e) {
        setPickNote(errorText(e))
      }
    }, 700)
  }
  const nameOk = hasLetter(cleanText(f.name, LIMITS.name))
  const sameName = p.open && !me && p.going?.names.some((n) => n.toLowerCase() === firstName(cleanText(f.name, LIMITS.name)).toLowerCase())

  useEffect(() => { document.querySelector('.pr-page')?.scrollTo({ top: 0 }) }, [step])
  useEffect(() => { if (step === 'done') setPicks(p.me?.pk || []) }, [step])

  async function send(extra = {}) {
    const body = { ...f, ...extra }
    setBusy(true)
    setErr('')
    try {
      if (me) {
        onParty(await changeRsvp(p.id, me.gid, { guest: guestFor(p.id) }, body))
      } else {
        const res = await sendRsvp(p.id, body)
        rememberGuest(p.id, res.gid, res.token)
        onParty(res.party)
      }
      setF(body)
      setStep('done')
      if (body.status !== 'out') celebrate(themeOf(p), { big: body.status === 'in' })
    } catch (e) {
      setErr(errorText(e))
    }
    setBusy(false)
  }

  if (step === 'invite') {
    return (
      <>
        <motion.div className={`pr-invite th-${themeOf(p)}`} initial={{ scale: 0.92, rotate: -2 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }}>
          <ThemeDeco theme={themeOf(p)} year={themeOf(p) === 'newyear' ? nyYear(p.date) : null} />
          <span className={`sticker${/^[a-z]/i.test(inviteSticker(p)) ? ' latin' : ''}`}>{inviteSticker(p)}</span>
          <p className="pr-pre">You’re invited to</p>
          <h1>{partyTitle(p)}</h1>
          <ul className="pr-facts">{facts(p).map((x) => <li key={x}>{x}</li>)}</ul>
          {p.going?.n > 0 && <p className="pr-going">{goingLine(p.going)}</p>}
          {p.menuOut && plan.menu.length > 0 && (
            <div className="pr-glasses" aria-hidden="true">
              {plan.menu.slice(0, 3).map((d) => <span key={d.id} style={{ '--d2': d.color2 }}><PourStage drink={d} mode="static" /></span>)}
            </div>
          )}
          {me && <p className="pr-going">Hey {firstName(me.name)}, you said {me.status === 'in' ? 'I’m in' : me.status === 'maybe' ? 'maybe' : 'you can’t make it'}. Changed your mind?</p>}
          {p.closed && !me ? (
            <p className="pr-closed">RSVPs are closed. Ask {p.name} if you still want to come.</p>
          ) : (
            <div className="pr-rsvp">
              <button className="big-btn" onClick={() => { set({ status: 'in' }); setStep('name') }}>I’m in!</button>
              <button className="ghost-btn" onClick={() => { set({ status: 'maybe' }); setStep('name') }}>Maybe</button>
              <button className="ghost-btn" onClick={() => { set({ status: 'out' }); setStep('name') }}>Can’t make it</button>
            </div>
          )}
          <p className="gate-legal">For people of legal drinking age where they live. Please drink responsibly.</p>
        </motion.div>
        <p className="pr-made">Made with houseBARty · <a href="/#plan">Plan your own party →</a></p>
      </>
    )
  }

  if (step === 'name') {
    return (
      <>
        <h2 className="pl-q">What should we call you?</h2>
        <p className="pl-qsub">{f.status === 'in' ? 'You’re in. Nice.' : f.status === 'maybe' ? 'A maybe is fine. You can change it later.' : `We’ll let ${p.name} know.`}</p>
        <div className="pr-form">
          {p.open ? (
            <Field
              label="Your name" value={f.name} placeholder="Type your name" max={LIMITS.name} autoFocus onChange={(v) => set({ name: v })}
              helper={sameName ? `There’s already a ${firstName(f.name)}. Add an initial so ${p.name} can tell you apart?` : ''}
            />
          ) : (
            <div className="pr-block">
              <Label>Find your name</Label>
              <div className="pl-chipset">
                {p.list.map(({ n, taken }) => {
                  const mine = me?.name === n
                  return (
                    <button key={n} type="button" className={`pl-chip ${f.name === n ? 'on' : ''}`} aria-pressed={f.name === n} disabled={taken && !mine} onClick={() => set({ name: n })}>
                      {f.name === n && <span aria-hidden="true">✓ </span>}{n}{taken && !mine && <small> · replied</small>}
                    </button>
                  )
                })}
              </div>
              <p className="pr-helper">Not on the list? Ask {p.name} to add you.</p>
            </div>
          )}
          {coming && p.ask.plus && p.open && (
            <div className="pr-block">
              <Label optional>Bringing anyone?</Label>
              <div className="pl-chipset">
                {[0, 1, 2, 3].map((n) => <Chip key={n} on={f.plus === n} onClick={() => set({ plus: n })}>{n ? `+${n}` : 'Just me'}</Chip>)}
              </div>
            </div>
          )}
        </div>
        {err && <p className="pr-error pr-alert" role="alert">{err}</p>}
        <div className="pl-nav">
          <button className="ghost-btn" onClick={() => { setErr(''); setStep('invite') }}>← Back</button>
          {hasMore
            ? <button className="big-btn" disabled={!nameOk} onClick={() => setStep('more')}>Next</button>
            : <button className="big-btn pl-share" disabled={!nameOk || busy} onClick={() => send()}>{busy ? 'Sending…' : coming ? 'Send RSVP' : 'Send'}</button>}
        </div>
      </>
    )
  }

  if (step === 'more') {
    return (
      <>
        <h2 className="pl-q">A few quick ones</h2>
        <p className="pl-qsub">All optional. Skip any.</p>
        <div className="pr-form">
          {picking && (
            <div className="pr-block">
              <Label optional>Which drinks are you up for?</Label>
              <div className="pl-chipset">
                {plan.final.map((d) => <Chip key={d.key} on={f.pk.includes(d.key)} onClick={() => set({ pk: flip(f.pk, d.key) })}>{d.name}</Chip>)}
              </div>
              <p className="pr-helper">Pick as many as you like. It helps {firstName(p.name)} know how much to make.</p>
            </div>
          )}
          {p.ask.drinks && <DrinkPrefs value={f} spirits={offerOf(p)} onChange={(v) => set(v)} />}
          {p.booze === 'byob' && (
            <div className="pr-block">
              <Label optional>What are you bringing?</Label>
              <div className="pl-chipset">
                {BRING.map(([id, text]) => (
                  <Chip key={id} on={f.bring.includes(id)} onClick={() => set({ bring: id === 'unsure' ? (f.bring.includes(id) ? [] : ['unsure']) : flip(f.bring.filter((x) => x !== 'unsure'), id) })}>{text}</Chip>
                ))}
              </div>
            </div>
          )}
          {p.ask.arrive && (
            <div className="pr-block">
              <Label optional>When are you coming?</Label>
              <div className="pl-chipset">
                {ARRIVE.map(([id, text]) => (
                  <Chip key={id} on={!pickTime && f.arrive === id} onClick={() => { setPickTime(false); set({ arrive: !pickTime && f.arrive === id ? '' : id }) }}>{text}</Chip>
                ))}
                <Chip on={pickTime} onClick={() => { setPickTime(!pickTime); set({ arrive: '' }) }}>Pick a time</Chip>
              </div>
              {pickTime && <input type="time" className="pr-input pr-time" aria-label="Arrival time" value={validTime(f.arrive) ? f.arrive : ''} onChange={(e) => set({ arrive: e.target.value })} />}
            </div>
          )}
          <p className="pr-helper">{p.name} sees your answers. Everything’s deleted 30 days after the party.</p>
        </div>
        {err && <p className="pr-error pr-alert" role="alert">{err}</p>}
        <div className="pl-nav">
          <button className="ghost-btn" onClick={() => { setErr(''); setStep('name') }}>← Back</button>
          <button className="ghost-btn" disabled={busy} onClick={() => send({ sp: [], nd: false, any: false, v: [], bring: [], arrive: '', pk: [] })}>Skip all</button>
          <button className="big-btn pl-share" disabled={busy} onClick={() => send()}>{busy ? 'Sending…' : 'Send RSVP'}</button>
        </div>
      </>
    )
  }

  // step === 'done'
  const first = firstName(me?.name || f.name)
  const st = me?.status || f.status
  if (st === 'out') {
    return (
      <div className="pl-intro">
        <p className="pl-hi">अगली बार!</p>
        <h2>Next time, pakka.</h2>
        <p className="pl-lede">We’ve told {p.name}.</p>
        <p className="pr-row">
          <a className="ss-btn wa" href={waLink(sorryText())} target="_blank" rel="noopener noreferrer"><WaIcon /> Send {p.name} a message</a>
          <button className="ghost-btn pr-light" onClick={() => setStep('invite')}>Change my RSVP</button>
        </p>
        <Loop />
      </div>
    )
  }
  return (
    <div className="pl-result">
      <p className="pl-hi">{st === 'in' ? 'पक्का!' : 'शायद?'}</p>
      <h2 className="pl-q">{st === 'in' ? `See you there, ${first}.` : `Hope you make it, ${first}.`}</h2>
      <p className="pl-qsub">{partyTitle(p)}</p>

      <Ticket p={p} me={me || f} status={st} />
      {p.going?.n > 0 && <p className="pr-going pr-tk-going">{goingLine(p.going)}</p>}
      <div className="pr-tk-actions">
        {p.date && <a className="ghost-btn pr-light" href={googleCalendarUrl(p)} target="_blank" rel="noopener noreferrer">Add to Google Calendar</a>}
        {p.date && <button className="ghost-btn pr-light" onClick={() => downloadIcs(p)}>Apple / Outlook calendar</button>}
        {p.map && <a className="ghost-btn pr-light" href={p.map} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>}
      </div>

      {picking && me ? (
        <section>
          <h3>What’s on the menu <small>Tap the ones you’re up for</small></h3>
          <PickMenu drinks={plan.final} picked={picks} onToggle={togglePick} onOpen={onOpenDrink} />
          <p className="pr-helper pr-pick-note" role="status">{pickNote || `${firstName(p.name)} sees how many people want each drink.`}</p>
        </section>
      ) : (
      <section>
        <h3>What’s on the menu</h3>
        {p.menuOut && plan.menu.length > 0
          ? <ul className="pt-grid">{plan.menu.map((d) => <MenuTile key={d.id} d={d} onOpen={onOpenDrink} />)}</ul>
          : <p className="pl-lede">The menu’s still brewing. {firstName(p.name)} will share it once the guest list settles, so check back closer to the party.</p>}
      </section>
      )}

      <section className="pr-row">
        {st === 'maybe' && <button className="big-btn" disabled={busy} onClick={() => send({ status: 'in' })}>I’m in now!</button>}
        {st === 'in' && <button className="big-btn" onClick={() => onShare({ kind: 'going', format: 'story' })}>Make my “I’m going” story</button>}
        <button className="ghost-btn pr-light" onClick={() => setStep('invite')}>Change my RSVP</button>
      </section>
      {err && <p className="pr-error pr-alert" role="alert">{err}</p>}

      <Loop />
    </div>
  )
}

// The way back in for the next host
function Loop() {
  return (
    <section className="pr-upsell">
      <div>
        <h3>Throwing your own?</h3>
        <p>Plan it on houseBARty. Free.</p>
      </div>
      <a className="big-btn" href="/#plan">Plan a party →</a>
    </section>
  )
}

// ---------- the host ----------

function HostPage({ p, plan, hostKey, fresh, room, onParty, onShare, onOpenDrink }) {
  const [editing, setEditing] = useState(false)
  const [building, setBuilding] = useState(false)
  const [mine, setMine] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [toast, setToast] = useState('')
  const [busy, setBusy] = useState(false)
  // The invite card as a picture, made in the background so "Send on WhatsApp" can attach it
  const [cardImg, setCardImg] = useState(null)
  const c = p.agg.count
  const others = p.guests.filter((g) => !g.host)
  const waiting = p.open ? [] : p.list.filter((x) => !x.taken).map((x) => x.n)
  const bringing = others.filter((g) => g.status !== 'out' && g.bring?.some((x) => x !== 'unsure'))

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2400) }
  const copy = async (text, done) => flash((await copyText(text)) ? done : 'Could not copy here. Use Send on WhatsApp instead.')
  // On a computer the message is copied as well, in case WhatsApp isn't set up there
  const whatsapp = (text, blob) => {
    const how = sendWhatsApp({ text, blob, name: 'housebarty-invite.png' })
    if (how === 'opened-copied') flash('Message copied too. If WhatsApp doesn’t open, paste it in any chat.')
    if (how === 'copied-too') flash('Message copied too. If only the card arrives, paste it as the caption.')
  }

  async function run(fn, done) {
    setBusy(true)
    try {
      const next = await fn()
      if (next) onParty(next)
      if (done) flash(done)
      return true
    } catch (e) {
      flash(errorText(e))
      return false
    } finally {
      setBusy(false)
    }
  }

  async function removeParty() {
    const ok = await run(() => deleteParty(p.id, hostKey).then(() => null))
    if (ok) { forgetParty(p.id); location.assign('/') }
  }

  const finalMenu = (
    <FinalMenu
      p={p} plan={plan} busy={busy} onOpenDrink={onOpenDrink} guests={p.guests}
      onBuild={() => setBuilding(true)}
      onShare={() => onShare({ kind: 'partymenu', format: 'post' })}
      onClear={() => run(() => saveParty(p.id, hostKey, { menu: null }), 'Back to the suggested menu')}
    />
  )

  return (
    <div className="pl-result">
      <p className="pl-hi">{fresh ? 'हो गया!' : inviteSticker(p)}</p>
      <h2 className="pl-q">{fresh ? 'Your invite is ready.' : partyTitle(p)}</h2>
      <p className="pl-qsub">{fresh ? 'Send it to the group. The menu updates as people RSVP.' : facts(p).join(' · ')}</p>

      <section className="pr-share">
        <CardPreview p={p} plan={plan} onImage={setCardImg} onOpen={() => onShare({ kind: 'invite', format: 'post' })} />
        <div className="pr-share-side">
        {fresh && <span className="pr-title-card">{partyTitle(p)}</span>}
        {fresh && facts(p).length > 0 && <p className="pr-share-facts">{facts(p).join(' · ')}</p>}
        {room && <p className="pr-share-room">Room · {room.latin} · <i>{room.hindi}</i></p>}
        <button type="button" className="pr-link pr-design" onClick={() => setEditing('design')}>Change the card design</button>
        <div className="pr-btns">
          <button className="ss-btn wa" onClick={() => whatsapp(inviteText(p), cardImg)}>
            <WaIcon /> Send on WhatsApp
            <small>{isPhone() && canShareFiles() ? (cardImg ? 'The card and the message together. Pick WhatsApp.' : 'Making the card…') : 'The link shows the card as its preview'}</small>
          </button>
          <button className="ss-btn img" onClick={() => onShare({ kind: 'invite', format: 'post' })}>Share the invite card<small>WhatsApp, Insta story and more</small></button>
          <button className="ss-btn" onClick={() => copy(inviteText(p), 'Invite message copied. Paste it in any chat.')}>Copy invite message</button>
          <button className="ss-btn" onClick={() => copy(partyUrl(p.id), 'Invite link copied')}>Copy invite link</button>
        </div>
        </div>
      </section>

      {(p.closed || plan.final) && finalMenu}

      <section className="pr-hostlink">
        <h3>Save your host link</h3>
        <p>No login needed, so this link is your only way back to manage the party. Don’t send it to guests.</p>
        <div className="pr-btns">
          <button className="ss-btn" onClick={() => whatsapp(hostLinkText(p, hostKey))}>Send it to my WhatsApp</button>
          <button className="ss-btn" onClick={() => copy(hostUrl(p.id, hostKey), 'Host link copied. Keep it safe.')}>Copy host link</button>
        </div>
      </section>

      <section>
        <h3>The headcount</h3>
        <div className="pr-count">
          <div><b>{c.in}</b><span>In</span></div>
          <div><b>{c.maybe}</b><span>Maybe</span></div>
          <div><b>{c.out}</b><span>Can’t</span></div>
        </div>
        <p className="pr-countline">
          {others.length === 0
            ? 'That’s just you so far. Send the invite to get the party started.'
            : [`${p.agg.head - p.agg.nd} drinking`, p.agg.nd > 0 && `${p.agg.nd} not drinking tonight`, c.plus > 0 && plural(c.plus, 'plus-one')].filter(Boolean).join(' · ')}
        </p>
      </section>

      <section>
        <h3>Who’s coming</h3>
        <ul className="pr-guests">
          {p.guests.map((g) => (
            <li key={g.gid}>
              <div className="pr-guest-top">
                <b>{g.name}{g.host && ' (you)'}{g.plus > 0 && ` +${g.plus}`}</b>
                <span className={`pr-status ${g.status}`}>{g.status === 'in' ? 'In' : g.status === 'maybe' ? 'Maybe' : 'Can’t'}</span>
              </div>
              <small>
                {[
                  arriveText(g.arrive),
                  g.nd ? 'Not drinking tonight' : g.any ? 'Anything goes' : (g.sp || []).map((x) => label(GUEST_SPIRITS, x)).join(', '),
                  g.bring?.length > 0 && `Bringing: ${g.bring.map((x) => label(BRING, x).toLowerCase()).join(', ')}`,
                  plan.final && g.pk?.length > 0 && `Up for: ${plan.final.filter((d) => g.pk.includes(d.key)).map((d) => d.name).join(', ')}`,
                ].filter(Boolean).join(' · ') || (g.host ? 'Tell us what you’re drinking' : 'No extra details')}
              </small>
              {g.host
                ? <button className="pr-link" onClick={() => setMine({ sp: g.sp || [], nd: !!g.nd, any: !!g.any, v: g.v || [] })}>Set my drinks</button>
                : <button className="pr-link" onClick={() => setConfirm({ kind: 'guest', g })}>Remove</button>}
            </li>
          ))}
          {waiting.map((n) => (
            <li key={`w-${n}`} className="waiting">
              <div className="pr-guest-top"><b>{n}</b><span className="pr-status">No reply yet</span></div>
            </li>
          ))}
        </ul>
        {mine && (
          <div className="pr-panel">
            <DrinkPrefs value={mine} onChange={setMine} title="And what are you drinking?" flavourTitle="Flavours you love" />
            <div className="pr-row">
              <button className="big-btn" disabled={busy} onClick={async () => { if (await run(() => changeRsvp(p.id, 'host', { hostKey }, mine), 'Saved')) setMine(null) }}>Save</button>
              <button className="ghost-btn pr-light" onClick={() => setMine(null)}>Cancel</button>
            </div>
          </div>
        )}
        <p className="pr-row">
          <button className="ss-btn" onClick={() => whatsapp(reminderText(p))}>Send a reminder<small>Opens WhatsApp. Pick the group.</small></button>
        </p>
      </section>

      {bringing.length > 0 && (
        <section>
          <h3>Bottles coming</h3>
          <ul className="pl-unlocks">
            {bringing.map((g) => (
              <li key={g.gid}><b>{firstName(g.name)}</b><span>{g.bring.filter((x) => x !== 'unsure').map((x) => label(BRING, x).toLowerCase()).join(', ')}</span></li>
            ))}
          </ul>
        </section>
      )}

      {!(p.closed || plan.final) && finalMenu}

      <Menu p={p} plan={plan} onOpenDrink={onOpenDrink} />

      <section className="pr-settings">
        <h3>Party settings</h3>
        <div className="pr-switches">
          <Switch
            label="Close RSVPs" note="Guests see “RSVPs are closed”." on={p.closed}
            onChange={async (v) => {
              const ok = await run(() => saveParty(p.id, hostKey, { closed: v }), v ? (plan.final ? 'RSVPs closed' : 'RSVPs closed. Now set the menu.') : 'RSVPs open again')
              if (ok && v && !plan.final) setTimeout(() => document.getElementById('pr-final')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
            }}
          />
          <Switch label="Show guests the menu" note="Off until you’ve settled it. Till then guests see “The menu’s still brewing”." on={!!p.menuOut} onChange={(v) => run(() => saveParty(p.id, hostKey, { menuOut: v }), v ? 'Guests can see the menu' : 'Menu hidden from guests')} />
          <Switch label="Show who’s coming to guests" note="First names only." on={p.showNames} onChange={(v) => run(() => saveParty(p.id, hostKey, { showNames: v }), 'Saved')} />
        </div>
        <div className="pr-block pr-gap">
          <Label>Rounds per person</Label>
          <div className="pl-chipset">
            {[1, 2, 3, 4, 5].map((n) => (
              <Chip key={n} on={plan.r === n} onClick={() => plan.r !== n && run(() => saveParty(p.id, hostKey, { r: n }), `Sized for ${plural(n, 'round')}`)}>{n}</Chip>
            ))}
          </div>
        </div>
        <p className="pr-row">
          <button className="ghost-btn pr-light" onClick={() => setEditing(true)}>Edit details</button>
          <button className="ghost-btn pr-light pr-danger" onClick={() => setConfirm({ kind: 'party' })}>Delete party</button>
        </p>
        <p className="pr-helper">This party is deleted automatically on {fmtDate(p.deleteOn, { year: true })}.</p>
      </section>

      <AnimatePresence>
        {building && (
          <MenuBuilder
            key="menu" p={p} plan={plan} busy={busy} onOpenDrink={onOpenDrink} onClose={() => setBuilding(false)}
            onSave={async (body) => {
              if (await run(() => saveParty(p.id, hostKey, body), body.menuOut ? 'Menu saved. Guests can see it.' : 'Menu saved')) {
                setBuilding(false)
                setTimeout(() => onShare({ kind: 'partymenu', format: 'post' }), 250)
              }
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editing && <EditDetails key="edit" p={p} plan={plan} design={editing === 'design'} onClose={() => setEditing(false)} onSave={async (body) => { if (await run(() => saveParty(p.id, hostKey, body), 'Saved. Guests see the update now.')) setEditing(false) }} busy={busy} />}
      </AnimatePresence>

      <AnimatePresence>
        {confirm && (
          <Confirm
            key="confirm"
            title={confirm.kind === 'party' ? `Delete ${partyTitle(p)}?` : `Remove ${confirm.g.name} from the list?`}
            text={confirm.kind === 'party' ? 'All RSVPs go too. This can’t be undone.' : 'They can RSVP again with the invite link.'}
            yes={confirm.kind === 'party' ? 'Delete' : 'Remove'}
            no={confirm.kind === 'party' ? 'Keep it' : 'Keep'}
            onNo={() => setConfirm(null)}
            onYes={async () => {
              const what = confirm
              setConfirm(null)
              if (what.kind === 'party') await removeParty()
              else await run(() => removeGuest(p.id, what.g.gid, hostKey), `${firstName(what.g.name)} removed`)
            }}
          />
        )}
      </AnimatePresence>

      {toast && <motion.div className="toast pr-toast" role="status" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{toast}</motion.div>}
    </div>
  )
}

// The host's invite card, small: tap it for the share sheet. It is also turned into a picture in
// the background, so "Send on WhatsApp" can attach it on phones.
function CardPreview({ p, plan, onImage, onOpen }) {
  const box = useRef(null)
  const card = useRef(null)
  const [scale, setScale] = useState(0.2)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => el.clientWidth && setScale(el.clientWidth / 1080)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const look = JSON.stringify([p.theme, p.name, p.occasion, p.title, p.date, p.time, p.where, p.booze, p.menuOut, (plan?.menu || plan?.drinks || []).slice(0, 3).map((d) => `${d.id}:${d.name}`)])
  useEffect(() => {
    let live = true
    onImage(null)
    const t = setTimeout(async () => {
      try {
        const b = await cardBlob(card.current, 1080, 1350)
        if (live && b) onImage(b)
      } catch { /* the share sheet can still make it */ }
    }, 600)
    return () => { live = false; clearTimeout(t) }
  }, [look])
  return (
    <button type="button" className="pr-cardprev" ref={box} onClick={onOpen} aria-label="Your invite card. Open the share options" style={{ height: 1350 * scale }}>
      <span style={{ transform: `scale(${scale})` }}>
        <ShareCard ref={card} kind="invite" party={p} plan={plan} format="post" />
      </span>
    </button>
  )
}

const SHOPS = ['liquor', 'qc', 'online', 'kitchen']

// What to buy for the host's own party menu, sized by who's coming and the drinks they're up for
function FinalShop({ p, plan, shop }) {
  const each = shop.serves.map((s) => `${s.n} ${s.name}`)
  const covers = each.length > 1 ? `${each.slice(0, -1).join(', ')} and ${each[each.length - 1]}` : each[0]
  return (
    <section className="pl-shop" id="pr-shop">
      <h3>Shopping list <small>for your party menu · only you see this</small></h3>
      <p className="pl-shop-size">
        Enough for {covers}. That’s {plural(Math.max(1, p.agg.drinkers), 'drinker')}, {plural(plan.r, 'round')} each
        {shop.byPicks ? ', with more of the drinks guests are up for' : ''}. Updates with every RSVP.
      </p>
      {SHOPS.map((k) => shop.groups[k]?.length > 0 && (
        <div key={k} className="pl-shop-group">
          <span className="where" style={{ background: WHERE[k].color }}>{WHERE[k].label}</span>
          <ul>
            {shop.groups[k].map((x) => (
              <li key={x.id}><span>{x.name}</span><b>{x.main}{x.hint && <small> {x.hint}</small>}</b></li>
            ))}
          </ul>
        </div>
      ))}
      {shop.own.length > 0 && (
        <div className="pl-shop-group">
          <span className="where" style={{ background: '#fff' }}>Your own drinks · buy by your recipe</span>
          <ul>
            {shop.own.map((o) => (
              <li key={o.key}><span>{o.name}{o.names.length > 0 && <small> · {o.names.join(', ').toLowerCase()}</small>}</span><b>{plural(o.n, 'serve')}</b></li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

// The menu and, for the host, what to buy. Same pieces as the planner's result screens.
function Menu({ p, plan, onOpenDrink }) {
  const [allReady, setAllReady] = useState(false)
  const a = p.agg
  // Once the host has set a menu, the shopping list is for that menu, not for the suggestions.
  // If it can't be worked out, the page falls back to what it showed before rather than breaking.
  const shop = useMemo(() => {
    if (!plan.final) return null
    try { return finalShop(p, plan, plan.final) } catch (e) { console.error(e); return null }
  }, [p, plan])
  const forMenu = shop && (
    <>
      <FinalShop p={p} plan={plan} shop={shop} />
      <Tips tips={shop.tips} />
    </>
  )
  const sized =`For ${plural(Math.max(1, a.drinkers), 'drinker')}, ${plural(plan.r, 'round')}. Updates with every RSVP. ${plan.final ? 'Guests see your party menu, not this.' : p.menuOut ? 'Guests can see it.' : 'Only you see it until you switch on “Show guests the menu” below.'}`
  if (plan.m === 'have') {
    const { ready, almost, buy } = plan.inv
    const onMenu = new Set(plan.auto.map((d) => d.id))
    const alsoReady = ready.filter(({ d }) => !onMenu.has(d.id))
    return (
      <>
        {forMenu}
        <section>
          <h3>{plan.final ? 'What the RSVPs suggest' : 'The menu'} <small>{sized}</small></h3>
          {plan.auto.length > 0
            ? <ul className="pt-grid">{plan.auto.map((d) => <Tile key={d.id} d={d} onOpen={onOpenDrink} />)}</ul>
            : <p className="pl-lede">{p.booze === 'byob' ? 'Nothing to pour yet. It fills in as guests say what they’re bringing.' : 'Almost there. A quick-app order sorts it.'}</p>}
        </section>
        {alsoReady.length > 0 && (
          <section>
            <h3>Also ready to pour <small>only you see this</small></h3>
            <ul className="pt-grid">{(allReady ? alsoReady : alsoReady.slice(0, 8)).map(({ d }) => <Tile key={d.id} d={d} onOpen={onOpenDrink} />)}</ul>
            {alsoReady.length > 8 && !allReady && <button className="shelf-more" onClick={() => setAllReady(true)}>Show all {alsoReady.length}</button>}
          </section>
        )}
        {almost.length > 0 && (
          <section>
            <h3>One quick-app order away <span className="where" style={{ background: WHERE.qc.color }}>10–15 min</span></h3>
            <ul className="pt-grid">{almost.slice(0, 9).map(({ d, missing }) => <Tile key={d.id} d={d} note={`Need ${names(missing)}`} onOpen={onOpenDrink} />)}</ul>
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
        {!shop && plan.extras.length > 0 && (
          <section className="pl-shop">
            <h3>Also pick up <small>only you see this</small></h3>
            <div className="pl-shop-group">
              <ul>{plan.extras.map((x) => <li key={x.id}><span>{x.name}</span><b>{x.main}<small> {x.hint}</small></b></li>)}</ul>
            </div>
          </section>
        )}
      </>
    )
  }
  const { groups } = plan.shop
  return (
    <>
      {forMenu}
      <section>
        <h3>{plan.final ? 'What the RSVPs suggest' : 'The menu'} <small>{sized}</small></h3>
        {plan.drinks.length > 0
          ? <ul className="pt-grid">{plan.drinks.map((d) => <Tile key={d.id} d={d} onOpen={onOpenDrink} />)}</ul>
          : <p className="pl-lede">Nothing fits all of that yet. It fills in as people RSVP.</p>}
      </section>
      {!shop && plan.drinks.length > 0 && (
        <section className="pl-shop">
          <h3>Shopping list <small>only you see this</small></h3>
          {SHOPS.map((k) => groups[k]?.length > 0 && (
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
      )}
      {!shop && <Tips tips={plan.tips || []} />}
    </>
  )
}

// Every field from the invite screens, on one page
function EditDetails({ p, plan, design, busy, onSave, onClose }) {
  const [d, setD] = useState({ theme: themeOf(p), name: p.name, occasion: p.occasion, title: p.title, date: p.date || '', time: p.time, where: p.where, map: p.map || '', ask: { ...p.ask }, offer: p.offer?.length ? [...p.offer] : GUEST_SPIRITS.map(([id]) => id), open: p.open, list: (p.list || []).map((x) => x.n), showNames: p.showNames })
  const set = (patch) => setD((x) => ({ ...x, ...patch }))
  const nameOk = hasLetter(cleanText(d.name, LIMITS.name))
  const mapBad = cleanMap(d.map) === null
  const dateYmd = d.date
  const ok = nameOk && !mapBad && (d.open || d.list.length > 0) && (!d.ask.drinks || d.offer.length > 0)
  return (
    <motion.div className="planner pr-edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Edit party details">
      <div className="pl-bar">
        <span className="pl-brand">Edit details</span>
        <button className="close pl-close" onClick={onClose} aria-label="Close">✕</button>
      </div>
      <div className="pl-wrap">
        {design && <><h3 className="pl-sub pr-design-h">Invite card</h3><ThemePicker party={{ ...p, ...d, date: dateYmd || '' }} value={d.theme} onChange={(theme) => set({ theme })} /></>}
        <div className="pr-form">
          <Field label="Your name" value={d.name} max={LIMITS.name} onChange={(v) => set({ name: v })} error={nameOk ? '' : 'Add a name so friends know whose party it is.'} />
          <Field label="What’s the occasion?" optional value={d.occasion} placeholder="e.g. birthday, NYE" max={LIMITS.occasion} onChange={(v) => set({ occasion: v })} />
          <Field label="Party title" optional value={d.title} placeholder={partyTitle({ ...d, title: '' })} max={LIMITS.title} helper="Leave empty to use the title above." onChange={(v) => set({ title: v })} />
          <DatePick value={d.date} onChange={(date) => set({ date })} />
          <Field label="Time" optional type="time" value={d.time} onChange={(v) => set({ time: v })} />
          <Field label="Where?" optional value={d.where} placeholder={`e.g. ${d.name}’s place, Bandra`} max={LIMITS.where} helper="Anyone with the invite sees this." onChange={(v) => set({ where: v })} />
          <Field label="Google Maps link" optional type="url" inputMode="url" value={d.map} placeholder="Paste a Google Maps link" max={LIMITS.map} helper="Only guests who RSVP see the map." error={mapBad ? 'That’s not a Google Maps link. Paste one from Google Maps, or leave it empty.' : ''} onChange={(v) => set({ map: v })} />
        </div>
        <h3 className="pl-sub">What guests are asked</h3>
        <div className="pr-switches">
          <Switch label="What they’re drinking" on={d.ask.drinks} onChange={(v) => set({ ask: { ...d.ask, drinks: v } })} />
          {d.ask.drinks && <SpiritOffer value={d.offer} onChange={(offer) => set({ offer })} />}
          <Switch label="When they’re coming" on={d.ask.arrive} onChange={(v) => set({ ask: { ...d.ask, arrive: v } })} />
          <Switch label="If they’re bringing anyone" on={d.ask.plus} onChange={(v) => set({ ask: { ...d.ask, plus: v } })} />
        </div>
        <h3 className="pl-sub">Who can RSVP?</h3>
        <div className="pl-options pr-two">
          <button className={`pl-opt ${d.open ? 'on' : ''}`} aria-pressed={d.open} onClick={() => set({ open: true })}><b>Anyone with the link</b><small>Friends can forward it.</small></button>
          <button className={`pl-opt ${!d.open ? 'on' : ''}`} aria-pressed={!d.open} onClick={() => set({ open: false })}><b>Only my guest list</b><small>You add the names. Nobody else can join.</small></button>
        </div>
        {!d.open && <NamesBox names={d.list} onChange={(list) => set({ list })} />}
        {!design && <><h3 className="pl-sub">Invite card</h3><ThemePicker party={{ ...p, ...d, date: dateYmd || '' }} value={d.theme} onChange={(theme) => set({ theme })} /></>}
      </div>
      <div className="pl-nav">
        <button className="ghost-btn" onClick={onClose}>Cancel</button>
        <button className="big-btn pl-share" disabled={!ok || busy} onClick={() => onSave({ ...d, date: dateYmd || '', list: d.open ? [] : d.list })}>{busy ? 'Saving…' : 'Save changes'}</button>
      </div>
    </motion.div>
  )
}

function Confirm({ title, text, yes, no, onYes, onNo }) {
  return (
    <motion.div className="gate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="gate-card" role="alertdialog" aria-modal="true" aria-labelledby="pr-confirm" initial={{ scale: 0.9, rotate: -2 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }}>
        <h2 id="pr-confirm">{title}</h2>
        <p>{text}</p>
        <div className="gate-btns">
          <button className="big-btn" onClick={onYes}>{yes}</button>
          <button className="ghost-btn" onClick={onNo} autoFocus>{no}</button>
        </div>
      </motion.div>
    </motion.div>
  )
}
