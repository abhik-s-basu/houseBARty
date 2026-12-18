import { forwardRef } from 'react'
import PourStage from './PourStage.jsx'
import { FLAVOR_AXES, DRINKS } from '../data/drinks.js'
import { INGREDIENTS, WHERE } from '../data/ingredients.js'
import { scaled } from '../lib/amounts.js'
import { SITE_URL } from '../lib/share.js'
import { INVITE_THEMES, themeOf, inviteSticker } from '../data/inviteThemes.js'
import ThemeDeco, { nyYear } from './ThemeDeco.jsx'
import { partyTitle, partyAt, fmtDate, fmtTime, boozeLabel } from '../lib/partyRules.js'

export const FORMATS = {
  post: { w: 1080, h: 1350, label: 'Post 4:5' },
  story: { w: 1080, h: 1920, label: 'Story 9:16' },
  og: { w: 1200, h: 630, label: 'Link preview' },
}

const shortUrl = (path = '') => (SITE_URL + path).replace(/^https?:\/\//, '').replace(/\/$/, '')

const Wordmark = () => (
  <span className="sc-word">house<b>BAR</b>ty</span>
)

const Sticker = ({ text }) => (
  <span className={`sc-sticker ${/^[a-z]/i.test(text) ? 'latin' : ''}`}>{text}</span>
)

function Bars({ drink }) {
  return (
    <div className="sc-bars">
      {FLAVOR_AXES.map((a) => (
        <span key={a.key}>
          <span className="sc-bar"><i style={{ height: `${Math.max(drink.flavor[a.key], 0.3) * 20}%`, background: a.color }} /></span>
          <small>{a.label === 'Spirit-forward' ? 'Strong' : a.label}</small>
        </span>
      ))}
    </div>
  )
}

function Art({ drink, size }) {
  return (
    <span className="sc-art" style={{ width: size, height: size, '--d2': drink.color2 }}>
      <PourStage drink={drink} mode="static" />
    </span>
  )
}

function Ingredients({ drink }) {
  return (
    <ul className="sc-ings">
      {drink.ingredients.filter(([id]) => !INGREDIENTS[id].optional).map((row) => (
        <li key={row[0]}>
          <span>{INGREDIENTS[row[0]].name}</span>
          <b>{row[0] === 'ice' ? 'lots' : scaled(row, 1).main}</b>
        </li>
      ))}
    </ul>
  )
}

function Steps({ drink, size }) {
  return (
    <ol className="sc-steps" style={{ fontSize: size }}>
      {drink.steps.map((s, i) => (
        <li key={i}><span className="sc-num">{i + 1}</span><span>{s.t}</span></li>
      ))}
    </ol>
  )
}

// ---------- one drink ----------

function DrinkCard({ drink, format }) {
  const chars = drink.steps.reduce((s, x) => s + x.t.length, 0) + drink.steps.length * 30
  const url = shortUrl(`d/${drink.id}/`)
  if (format === 'og') {
    return (
      <>
        <Art drink={drink} size={470} />
        <div className="sc-og-copy">
          <Wordmark />
          <Sticker text={drink.sticker} />
          <h1 className="sc-name">{drink.name}</h1>
          <p className="sc-line">{drink.line}</p>
          <p className="sc-chips">
            {drink.ingredients.filter(([id]) => id !== 'ice' && !INGREDIENTS[id].optional).slice(0, 5).map(([id]) => (
              <span key={id}>{INGREDIENTS[id].name}</span>
            ))}
          </p>
          <span className="sc-meta">{drink.time} min · {drink.level} · tap for the pour animation</span>
        </div>
      </>
    )
  }
  const story = format === 'story'
  return (
    <>
      <header className="sc-top">
        <Wordmark />
        <span className="sc-meta">{drink.time} min · {drink.level}</span>
      </header>
      <div className="sc-hero">
        <div className="sc-hero-copy">
          <Sticker text={drink.sticker} />
          <h1 className="sc-name">{drink.name}</h1>
          <p className="sc-line">{drink.line}</p>
          <Bars drink={drink} />
        </div>
        <Art drink={drink} size={story ? 400 : 380} />
      </div>
      <div className="sc-panel">
        <div>
          <h2>You need <small>1 drink</small></h2>
          <Ingredients drink={drink} />
        </div>
        <div>
          <h2>Make it</h2>
          <Steps drink={drink} size={story ? (chars > 520 ? 23 : chars > 400 ? 25 : 27) : chars > 430 ? 19 : chars > 330 ? 20 : chars > 250 ? 22 : 25} />
        </div>
      </div>
      <footer className="sc-foot">
        <span className="sc-url">{url}</span>
        <span>Watch the pour →</span>
      </footer>
    </>
  )
}

// ---------- a party plan ----------

function PlanCard({ plan, format }) {
  const drinks = plan.drinks.slice(0, 6)
  const more = plan.drinks.length - drinks.length
  const have = plan.m === 'have'
  const bar = have ? [...(plan.s || []), ...(plan.x || [])].map((id) => INGREDIENTS[id]?.name).filter(Boolean) : []
  const liquor = !have ? plan.shop.groups.liquor || [] : []
  const quick = have
    ? (plan.toBuy || []).map((id) => INGREDIENTS[id].name)
    : [...(plan.shop.groups.qc || []), ...(plan.shop.groups.online || [])].map((x) => x.name)

  if (format === 'og') {
    return (
      <>
        <div className="sc-og-copy">
          <Wordmark />
          <Sticker text="पार्टी प्लान" />
          <h1 className="sc-name">Party for {plan.crew.label}</h1>
          <p className="sc-line">{plan.drinks.length} cocktails, {have ? 'made from what’s already in the bar' : 'with the full shopping list'}.</p>
        </div>
        <div className="sc-og-glasses">
          {drinks.slice(0, 4).map((d) => <Art key={d.id} drink={d} size={230} />)}
        </div>
      </>
    )
  }

  return (
    <>
      <header className="sc-top">
        <Wordmark />
        <span className="sc-meta">{have ? 'Made from our bar' : `${plan.r} round${plan.r > 1 ? 's' : ''}, sorted`}</span>
      </header>
      <div className="sc-plan-head">
        <Sticker text="पार्टी प्लान" />
        <h1 className="sc-name">Party for {plan.crew.label}</h1>
        <p className="sc-line">
          {have && plan.ready < plan.drinks.length
            ? <>{plan.ready} ready to pour, {plan.drinks.length - plan.ready} more after a quick-app run.</>
            : <>{plan.drinks.length} cocktail{plan.drinks.length === 1 ? '' : 's'} on the menu tonight.</>}
        </p>
      </div>
      <ul className="sc-menu">
        {drinks.map((d) => (
          <li key={d.id} style={{ '--d': d.color, '--d2': d.color2 }}>
            <span className="sc-mini"><PourStage drink={d} mode="static" /></span>
            <b>{d.name}</b>
            <small>{d.level} · {d.time} min</small>
          </li>
        ))}
        {more > 0 && <li className="sc-more"><b>+{more} more</b></li>}
      </ul>
      <div className="sc-panel sc-plan-panel">
        {have ? (
          <>
            <div><h2>In the bar</h2><p className="sc-list">{bar.join(' · ')}</p></div>
            {quick.length > 0 && <div><h2>Grab from a quick app</h2><p className="sc-list">{quick.join(' · ')}</p></div>}
          </>
        ) : (
          <>
            <div>
              <h2><span className="sc-where" style={{ background: WHERE.liquor.color }}>Liquor shop</span></h2>
              <ul className="sc-ings">{liquor.map((x) => <li key={x.id}><span>{x.name}</span><b>{x.main}</b></li>)}</ul>
            </div>
            <div>
              <h2><span className="sc-where" style={{ background: WHERE.qc.color }}>Quick app</span></h2>
              <p className="sc-list">{quick.join(' · ')}</p>
            </div>
          </>
        )}
      </div>
      <footer className="sc-foot">
        <span className="sc-url">{shortUrl()}</span>
        <span>Plan yours →</span>
      </footer>
    </>
  )
}

// ---------- a party invite, and a guest's "I'm going" ----------

const pickDrinks = (ids) => ids.map((id) => DRINKS.find((d) => d.id === id)).filter(Boolean)

function InviteCard({ party, plan, format, going }) {
  const theme = themeOf(party)
  // Real drinks only once the host has shared the menu; till then, the design's own three as decoration
  const menu = party?.menuOut ? plan?.menu || plan?.drinks || [] : []
  const picks = menu.length >= 3 ? menu.slice(0, 3) : pickDrinks(INVITE_THEMES[theme].picks)
  const deco = <ThemeDeco theme={theme} year={theme === 'newyear' ? nyYear(party?.date) : null} />
  // The link preview for every party page: no names, the page's own title carries those
  if (format === 'og' || !party?.name) {
    return (
      <>
        {deco}
        <div className="sc-og-copy">
          <Wordmark />
          <Sticker text={theme === 'house' ? 'चलो, party!' : inviteSticker(party)} />
          <h1 className="sc-name">You’re invited to a houseBARty</h1>
          <p className="sc-line">Tap for the date, the place and the menu. RSVP in a few taps.</p>
        </div>
        <div className="sc-og-glasses sc-home-glasses">
          {picks.map((d) => <Art key={d.id} drink={d} size={250} />)}
        </div>
      </>
    )
  }
  const story = format === 'story'
  const title = partyTitle(party)
  const facts = [fmtDate(party.date), fmtTime(party.time), partyAt(party), boozeLabel(party)].filter(Boolean)
  const host = typeof location === 'undefined' ? 'housebarty.com' : location.host
  const me = going && party.me?.name ? party.me.name.split(' ')[0] : ''
  return (
    <>
      {deco}
      <header className="sc-top">
        <Wordmark />
      </header>
      <div className="sc-inv-head">
        <Sticker text={inviteSticker(party)} />
        <p className="sc-pre">{going ? (me ? `${me} is going to` : 'I’m going to') : 'You’re invited to'}</p>
        <h1 className="sc-name" style={{ fontSize: title.length > 34 ? (story ? 92 : 80) : title.length > 24 ? (story ? 108 : 94) : story ? 124 : 108 }}>{title}</h1>
      </div>
      <ul className="sc-facts">{facts.map((x) => <li key={x}>{x}</li>)}</ul>
      <div className="sc-inv-glasses">
        {picks.map((d) => <Art key={d.id} drink={d} size={story ? 300 : 250} />)}
        {going && <span className="sc-stamp"><b>पक्का!</b><small>I’m in</small></span>}
      </div>
      <footer className="sc-foot">
        {/* The RSVP link travels in the message itself, so the invite card carries no room name or link */}
        {going && <span className="sc-url">{host}</span>}
        <span className="sc-foot-end">{going ? 'Plan yours →' : 'Tap the link to RSVP →'}</span>
      </footer>
    </>
  )
}

// ---------- the host's party menu ----------

function MenuCard({ party, plan, format }) {
  const theme = themeOf(party)
  const drinks = (plan?.menu || []).slice(0, 8)
  const story = format === 'story'
  const n = drinks.length
  const title = partyTitle(party)
  const facts = [fmtDate(party.date), fmtTime(party.time)].filter(Boolean).join(' · ')
  // Rows grow when there are fewer drinks; two columns once there are more than four
  const two = n > 4
  const art = story ? (two ? 190 : n > 2 ? 230 : 280) : (two ? 150 : n > 2 ? 190 : 240)
  const nameSize = story ? (two ? 46 : 62) : (two ? 38 : 54)
  return (
    <>
      <ThemeDeco theme={theme} year={theme === 'newyear' ? nyYear(party?.date) : null} />
      <header className="sc-top">
        <Wordmark />
        {facts && <span className="sc-meta">{facts}</span>}
      </header>
      <div className="sc-mn-head">
        <Sticker text="आज का मेन्यू" />
        <p className="sc-pre">Tonight’s bar menu</p>
        <h1 className="sc-name" style={{ fontSize: title.length > 30 ? (story ? 84 : 72) : story ? 104 : 90 }}>{title}</h1>
      </div>
      <ol className={`sc-mn${two ? ' two' : ''}`} style={{ '--art': `${art}px`, '--nm': `${nameSize}px` }}>
        {drinks.map((d, k) => (
          <li key={`${d.id}-${k}`}>
            <Art drink={d} size={art} />
            <span className="sc-mn-copy">
              <b>{d.name}</b>
              <small>{d.own ? (d.names.length ? d.names.slice(0, 3).join(' · ') : 'House special') : spiritLine(d)}</small>
              {d.own && <i>House special</i>}
            </span>
          </li>
        ))}
      </ol>
      <footer className="sc-foot">
        <span className="sc-url">{typeof location === 'undefined' ? 'housebarty.com' : location.host}</span>
        <span className="sc-foot-end">Cheers →</span>
      </footer>
    </>
  )
}

// "Gin · Lime · Tonic": the first few things in a catalog drink, for the menu card
const spiritLine = (d) => d.ingredients
  .filter(([id]) => id !== 'ice' && !INGREDIENTS[id]?.optional)
  .slice(0, 3).map(([id]) => INGREDIENTS[id].name).join(' · ')

// ---------- the site itself (link preview for the home page) ----------

function HomeCard() {
  const picks = ['minty-jamun-limonata', 'kala-khatta-slush', 'aam-panna-mojito'].map((id) => DRINKS.find((d) => d.id === id))
  return (
    <>
      <div className="sc-og-copy">
        <span className="sc-word sc-word-big">house<b>BAR</b>ty</span>
        <h1 className="sc-name">What are we pouring tonight?</h1>
        <p className="sc-line">House-party cocktails for India, scaled for your crew, with a party planner and pour-by-pour animations.</p>
      </div>
      <div className="sc-og-glasses sc-home-glasses">
        {picks.map((d) => <Art key={d.id} drink={d} size={250} />)}
      </div>
    </>
  )
}

const ShareCard = forwardRef(function ShareCard({ kind, drink, plan, party, format = 'post' }, ref) {
  const { w, h } = FORMATS[format]
  const accent = kind === 'drink' ? drink.color : '#FF3D8B'
  return (
    <div ref={ref} className={`sc sc-${format} sc-${kind}${kind === 'invite' || kind === 'going' || kind === 'partymenu' ? ` th-${themeOf(party)}` : ''}`} style={{ width: w, height: h, '--accent': accent }}>
      <span className="sc-glow" aria-hidden="true" />
      {kind === 'drink' && <DrinkCard drink={drink} format={format} />}
      {kind === 'plan' && <PlanCard plan={plan} format={format} />}
      {kind === 'home' && <HomeCard />}
      {kind === 'partymenu' && <MenuCard party={party} plan={plan} format={format} />}
      {(kind === 'invite' || kind === 'going') && <InviteCard party={party} plan={plan} format={format} going={kind === 'going'} />}
    </div>
  )
})

export default ShareCard
