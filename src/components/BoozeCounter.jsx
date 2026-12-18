// "Booze counter": tap a tile for every beer, peg, cocktail, shot or wine (and water) through the night.
// The log stays on this phone only (localStorage "hb-night"). When done, the night becomes a
// share image: one fancy cocktail glass in outline, the night's drink count inside and a tiny houseBARty
// logo under it. Three looks: a see-through sticker to paste on a story, the glass on your own photo,
// or our colours.
import { forwardRef, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { cardBlob, canShareFiles, canCopyImage, shareImage, download, copyImage, SITE_URL } from '../lib/share.js'

export const KINDS = [
  { id: 'beer', label: 'Beer', one: 'beer', many: 'beers', color: '#FFB627' },
  { id: 'peg', label: 'Peg', one: 'peg', many: 'pegs', note: 'Whisky, rum, any spirit', color: '#E58A3A' },
  { id: 'cocktail', label: 'Cocktail', one: 'cocktail', many: 'cocktails', color: '#FF3D8B' },
  { id: 'shot', label: 'Shot', one: 'shot', many: 'shots', color: '#C7E23C' },
  { id: 'wine', label: 'Wine', one: 'wine', many: 'wines', color: '#C2245C' },
  { id: 'water', label: 'Water', one: 'water', many: 'waters', note: 'Not counted as a drink', color: '#7FD6FF', water: true },
]
const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k]))
const isWater = (e) => KIND[e.k]?.water

// One path per glass, drawn in a 40 x 56 box and filled with the current colour
const GLASS = {
  beer: 'M8 15h20v33a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4ZM6.5 15a5 5 0 0 1 6-6.5 6.5 6.5 0 0 1 11 0 5 5 0 0 1 6 6.5ZM28 21h3.5a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H28v-4h3a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-3Z',
  peg: 'M6 22h28l-3 27.5A3 3 0 0 1 28 52H12a3 3 0 0 1-3-2.5ZM14 30h9v8h-9Z',
  cocktail: 'M3 12h34L22 29v17h7v4H11v-4h7V29ZM27 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z',
  shot: 'M10 28h20l-2.4 22a2.5 2.5 0 0 1-2.5 2H14.9a2.5 2.5 0 0 1-2.5-2Z',
  wine: 'M10 6h20c.6 11-3 20-8 21v19h7v4H11v-4h7V27c-5-1-8.6-10-8-21Z',
  water: 'M20 8c6.5 9.5 11.5 15.5 11.5 23a11.5 11.5 0 0 1-23 0C8.5 23.5 13.5 17.5 20 8Z',
}
export const Glass = ({ k, size = 40, ...rest }) => (
  <svg viewBox="0 0 40 56" width={size} height={size * 1.4} aria-hidden="true" {...rest}>
    <path d={GLASS[k]} fill="currentColor" fillRule="evenodd" />
  </svg>
)

// ---------- the night's numbers ----------

const KEY = 'hb-night'
const loadNight = () => {
  try {
    const n = JSON.parse(localStorage.getItem(KEY))
    return n && Array.isArray(n.log) ? n : { log: [] }
  } catch {
    return { log: [] }
  }
}
const saveNight = (n) => {
  try { localStorage.setItem(KEY, JSON.stringify(n)) } catch { /* storage unavailable */ }
}

const MIN = 60000
const HOUR = 60 * MIN

export function nightStats(log, now = Date.now()) {
  const drinks = log.filter((e) => !isWater(e))
  const count = Object.fromEntries(KINDS.map((k) => [k.id, log.filter((e) => e.k === k.id).length]))
  if (!log.length) return { drinks: 0, water: 0, count, mins: 0, pace: 0 }
  const first = log[0].t
  const last = log[log.length - 1].t
  // Time out runs from the first tap till now, but stops counting 45 minutes after the last tap,
  // so sharing the next morning doesn't add the sleep
  const end = Math.max(last, Math.min(now, last + 45 * MIN))
  const mins = Math.round((end - first) / MIN)
  return {
    drinks: drinks.length, water: count.water, count, mins, first, end,
    pace: drinks.length > 1 ? Math.round(mins / drinks.length) : 0,
    lastHour: drinks.filter((e) => now - e.t < HOUR).length,
    waterLastHour: log.some((e) => isWater(e) && now - e.t < HOUR),
  }
}

export const fmtMins = (m) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`)
const fmtClock = (t) => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])\.?m\.?/i, ' $1m').toLowerCase()
// ---------- the share image: one cocktail glass, the count inside ----------

export const NIGHT_LOOKS = {
  sticker: { label: 'Sticker', note: 'See-through, to paste on a story or photo' },
  photo: { label: 'On a photo', note: 'The glass on your picture' },
  card: { label: 'Card', note: 'Our colours, for the group chat' },
}
export const NIGHT_SIZES = { post: { w: 1080, h: 1350, label: 'Post 4:5' }, story: { w: 1080, h: 1920, label: 'Story 9:16' } }
const STICKER = { w: 920, h: 1260 }

// A fancy cocktail glass, drawn in a 400 x 520 box: a wide bowl (the count sits inside), stem and foot,
// with a lime wheel on the rim, a cocktail umbrella and a cherry on top
const BOWL = 'M44 168H356C356 300 286 366 200 366C114 366 44 300 44 168Z'
const STEM = 'M200 366V472M134 488Q200 466 266 488'
const LIME = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4
  return `M0 0L${(31 * Math.cos(a)).toFixed(1)} ${(31 * Math.sin(a)).toFixed(1)}`
}).join('')

export function CocktailGlass({ n, h, line = '#fff', ink = '#fff', label = true }) {
  const w = (h * 400) / 520
  const digits = String(n).length
  const sw = 8
  return (
    <div className="nc-glass" style={{ width: w, height: h, color: ink }}>
      <svg viewBox="0 0 400 520" width={w} height={h} aria-hidden="true">
        {/* the umbrella, tilted, its stick dipping into the drink */}
        <g transform="rotate(16 300 112)">
          <path d="M300 64L300 214" stroke={line} strokeWidth="6" strokeLinecap="round" />
          <path d="M232 112Q300 34 368 112Q351 98 334 112Q317 98 300 112Q283 98 266 112Q249 98 232 112Z" fill="#FF3D8B" stroke={line} strokeWidth="6" strokeLinejoin="round" />
          <path d="M300 48V64" stroke={line} strokeWidth="6" strokeLinecap="round" />
        </g>
        {/* the cherry */}
        <path d="M220 140Q212 108 186 96" fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" />
        <circle cx="220" cy="156" r="17" fill="#E0164E" stroke={line} strokeWidth="5" />
        {/* the glass */}
        <path d={BOWL} fill="none" stroke={line} strokeWidth={sw} strokeLinejoin="round" />
        <path d={STEM} fill="none" stroke={line} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        {/* the lime wheel, slotted on the rim */}
        <g transform="translate(86 150)">
          <circle r="42" fill="#C7E23C" stroke={line} strokeWidth="6" />
          <circle r="31" fill="#E8F59B" />
          <path d={LIME} stroke="#C7E23C" strokeWidth="4" strokeLinecap="round" />
        </g>
      </svg>
      <div className="nc-in" style={{ top: `${(200 / 520) * 100}%`, bottom: `${((520 - 350) / 520) * 100}%` }}>
        <b style={{ fontSize: w * (digits === 1 ? 0.42 : digits === 2 ? 0.37 : 0.27) }}>{n}</b>
        {label && <small style={{ fontSize: w * 0.058 }}>{n === 1 ? 'drink' : 'drinks'}</small>}
      </div>
    </div>
  )
}

const Wordmark = ({ size }) => <span className="sc-word" style={size ? { fontSize: size } : undefined}>house<b>BAR</b>ty</span>

// photo = { url, w, h } (the picture sets the canvas, at its own shape);
// place = { x, y, s }: where the glass sits on it (fractions of the width and height) and how big
export const NightCard = forwardRef(function NightCard({ stats, look, size = 'post', photo, place }, ref) {
  const onPhoto = look === 'photo' && photo
  const { w, h } = look === 'sticker' ? STICKER : onPhoto ? photo : NIGHT_SIZES[size]
  const line = look === 'card' ? '#FFB627' : '#fff'
  const ink = look === 'card' ? '#FFF0F7' : '#fff'
  if (onPhoto) {
    const glassH = Math.min(h, w * 1.3) * 0.5 * place.s
    return (
      <div ref={ref} className="nc nc-photo" style={{ width: w, height: h, backgroundImage: `url(${photo.url})` }}>
        <div className="nc-place" style={{ left: place.x * w, top: place.y * h, gap: glassH * 0.03 }}>
          <CocktailGlass n={stats.drinks} h={glassH} line={line} ink={ink} />
          <Wordmark size={Math.max(18, glassH * 0.042)} />
        </div>
      </div>
    )
  }
  // The glass takes most of the space; the logo sits small underneath
  const fit = (share) => Math.min(h * share, (w * 0.84 * 520) / 400)
  const glassH = look === 'sticker' ? 1060 : fit(0.62)
  return (
    <div ref={ref} className={`nc nc-${look}`} style={{ width: w, height: h }}>
      {look === 'photo' && <span className="nc-nophoto">Add a photo</span>}
      <CocktailGlass n={stats.drinks} h={glassH} line={line} ink={ink} />
      <Wordmark />
    </div>
  )
})

// Phone photos are huge: keep their shape, but cap the long side at 2160px so the image stays sharp
// on a story yet quick to make and share
const PHOTO_MAX = 2160
function loadPhoto(file) {
  return new Promise((resolve, reject) => {
    const src = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const s = Math.min(1, PHOTO_MAX / Math.max(img.naturalWidth, img.naturalHeight))
      const c = document.createElement('canvas')
      c.width = Math.round(img.naturalWidth * s)
      c.height = Math.round(img.naturalHeight * s)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(src)
      resolve({ url: c.toDataURL('image/jpeg', 0.92), w: c.width, h: c.height })
    }
    img.onerror = () => { URL.revokeObjectURL(src); reject(new Error('photo')) }
    img.src = src
  })
}

const START = { x: 0.5, y: 0.6, s: 1 }
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

function NightShare({ log, stats, onClose }) {
  const [look, setLook] = useState('sticker')
  const [size, setSize] = useState('story')
  const [photo, setPhoto] = useState(null)
  const [place, setPlace] = useState(START)
  const [scale, setScale] = useState(0.3)
  const [blob, setBlob] = useState(null)
  const [toast, setToast] = useState('')
  const box = useRef(null)
  const card = useRef(null)
  const fileIn = useRef(null)
  const onPhoto = look === 'photo' && !!photo
  const { w, h } = look === 'sticker' ? STICKER : onPhoto ? photo : NIGHT_SIZES[size]
  const files = canShareFiles()
  const name = `my-night-${look}.${onPhoto ? 'jpg' : 'png'}`
  const text = `${stats.drinks} ${stats.drinks === 1 ? 'drink' : 'drinks'}, ${fmtMins(stats.mins)} out. Counted on houseBARty: ${SITE_URL}#counter`
  const ready = look !== 'photo' || !!photo

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setScale(Math.min(el.clientWidth / w, el.clientHeight / h))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w, h])

  // Make the image ahead of time, so sharing opens straight away
  useEffect(() => {
    let live = true
    setBlob(null)
    if (!ready) return
    // While the glass is being moved, wait till it settles before drawing the (big) photo image
    const t = setTimeout(async () => {
      try {
        const b = await cardBlob(card.current, w, h, onPhoto ? { type: 'image/jpeg', quality: 0.9 } : {})
        if (live && b) setBlob(b)
      } catch {
        if (live) flash('Could not make the image. Try again.')
      }
    }, onPhoto ? 600 : 350)
    return () => { live = false; clearTimeout(t) }
  }, [look, size, photo, ready, place])

  // Move the glass with one finger (or the mouse) anywhere on the photo; pinch with two to resize
  const ptrs = useRef(new Map())
  const gesture = useRef(null)
  const placeRef = useRef(place)
  placeRef.current = place
  const begin = () => { gesture.current = { from: placeRef.current, pts: [...ptrs.current.values()] } }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const drag = onPhoto ? {
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture?.(e.pointerId)
      ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      begin()
    },
    onPointerMove: (e) => {
      if (!ptrs.current.has(e.pointerId) || !gesture.current) return
      ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
      const now = [...ptrs.current.values()]
      const { from, pts } = gesture.current
      if (now.length !== pts.length) return
      const mid = (list) => ({ x: list.reduce((t, p) => t + p.x, 0) / list.length, y: list.reduce((t, p) => t + p.y, 0) / list.length })
      const a = mid(pts)
      const b = mid(now)
      const k = now.length === 2 && dist(pts[0], pts[1]) > 10 ? dist(now[0], now[1]) / dist(pts[0], pts[1]) : 1
      setPlace({
        x: clamp(from.x + (b.x - a.x) / (scale * w), 0.05, 0.95),
        y: clamp(from.y + (b.y - a.y) / (scale * h), 0.05, 0.95),
        s: clamp(from.s * k, 0.35, 1.8),
      })
    },
    onPointerUp: (e) => { ptrs.current.delete(e.pointerId); begin() },
    onPointerCancel: (e) => { ptrs.current.delete(e.pointerId); begin() },
  } : {}

  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2600)
  }

  async function onPickPhoto(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      setPhoto(await loadPhoto(f))
      setPlace(START)
      setLook('photo')
    } catch {
      flash('That photo didn’t open. Try another one.')
    }
  }

  async function onShare() {
    try { await shareImage(blob, name, text) } catch (e) { if (e?.name !== 'AbortError') flash('Sharing didn’t work here. Save the image instead.') }
  }
  async function onCopy() {
    try {
      await copyImage(blob)
      flash(look === 'sticker' ? 'Sticker copied. Paste it on your story or photo.' : 'Image copied. Paste it in any chat.')
    } catch {
      flash('Your browser blocked it. Save the image instead.')
    }
  }

  return (
    <motion.div className="ss-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        className="ss nc-sheet" role="dialog" aria-modal="true" aria-labelledby="nc-title"
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0, transition: { duration: 0.15 } }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
      >
        <button className="close" onClick={onClose} aria-label="Close share">✕</button>
        <div className={`ss-preview nc-preview nc-preview-${look}`}>
          <div className="ss-fit" ref={box}>
            <div className={`ss-scaled${onPhoto ? ' nc-drag' : ''}`} style={{ width: w * scale, height: h * scale }} {...drag}>
              <div style={{ transform: `scale(${scale})`, transformOrigin: '0 0', width: w, height: h }}>
                <NightCard ref={card} stats={stats} look={look} size={size} photo={photo} place={place} />
              </div>
            </div>
          </div>
          {onPhoto && <span className="nc-hint" aria-hidden="true">Drag to move · pinch to resize</span>}
        </div>

        <div className="ss-side">
          <h2 id="nc-title">Share your night</h2>
          {onPhoto && (
            <div className="nc-tune">
              <p><b>Drag the glass</b> anywhere on your photo. Pinch, or use the slider, to resize it.</p>
              <label className="nc-size">
                <span>Size</span>
                <input type="range" min="35" max="180" value={Math.round(place.s * 100)} onChange={(e) => setPlace({ ...place, s: e.target.value / 100 })} />
              </label>
              <button className="ghost-btn" onClick={() => setPlace(START)}>Reset</button>
            </div>
          )}
          <div className="ss-formats nc-looks" role="radiogroup" aria-label="Look">
            {Object.entries(NIGHT_LOOKS).map(([id, l]) => (
              <button key={id} role="radio" aria-checked={look === id} className={look === id ? 'on' : ''} onClick={() => (id === 'photo' && !photo ? fileIn.current?.click() : setLook(id))}>
                {l.label}<small>{l.note}</small>
              </button>
            ))}
          </div>
          <input ref={fileIn} type="file" accept="image/*" hidden onChange={onPickPhoto} />
          {look === 'card' && (
            <div className="ss-formats" role="radiogroup" aria-label="Size">
              {Object.entries(NIGHT_SIZES).map(([id, s]) => (
                <button key={id} role="radio" aria-checked={size === id} className={size === id ? 'on' : ''} onClick={() => setSize(id)}>
                  {id === 'post' ? 'Chat & feed' : 'Insta story'}<small>{s.label}</small>
                </button>
              ))}
            </div>
          )}
          <div className="ss-actions">
            {look === 'photo' && (
              <button className="ss-btn nc-pick" onClick={() => fileIn.current?.click()}>{photo ? 'Change the photo' : 'Choose a photo'}</button>
            )}
            {canCopyImage() && !onPhoto && (
              <button className="ss-btn img" onClick={onCopy} disabled={!blob}>
                {!ready ? 'Copy image' : blob ? (look === 'sticker' ? 'Copy sticker' : 'Copy image') : 'Making the image…'}
                {look === 'sticker' && <small>Then paste it on an Insta story or any photo</small>}
              </button>
            )}
            {files && (
              <button className={`ss-btn${canCopyImage() ? '' : ' img'}`} onClick={onShare} disabled={!blob}>
                {blob || !ready ? 'Share the image' : 'Making the image…'}
                <small>WhatsApp, Instagram and more</small>
              </button>
            )}
            <button className="ss-btn" onClick={() => blob && download(blob, name)} disabled={!blob}>Save the image</button>
          </div>
          <p className="ss-note">
            {look === 'sticker'
              ? <>The sticker is see-through: copy it, open your story or a photo editor, and paste it on top.</>
              : look === 'photo' ? <>The picture keeps its own shape. Your photo stays on your phone: nothing is uploaded.</> : <>Made for the group chat.</>}
          </p>
        </div>

        {toast && <motion.div className="toast" role="status" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{toast}</motion.div>}
      </motion.div>
    </motion.div>
  )
}

// ---------- the counter ----------

export function BoozeCounterButton({ onOpen }) {
  return (
    <button className="bc-btn" onClick={onOpen} aria-haspopup="dialog">
      <Glass k="beer" size={15} />
      <span>Booze counter</span>
    </button>
  )
}

export default function BoozeCounter({ onClose }) {
  const [night, setNight] = useState(loadNight)
  const [now, setNow] = useState(Date.now)
  const [bump, setBump] = useState(null)
  const [sharing, setSharing] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const closeRef = useRef(null)
  const { log } = night
  const stats = useMemo(() => nightStats(log, now), [log, now])
  const last = log[log.length - 1]
  const stale = last && now - last.t > 12 * HOUR

  useEffect(() => saveNight(night), [night])
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000)
    closeRef.current?.focus()
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !sharing) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, sharing])

  const add = (k) => {
    const t = Date.now()
    setNow(t)
    setNight((n) => ({ ...n, log: [...n.log, { k, t }] }))
    setBump(`${k}${t}`)
    navigator.vibrate?.(12)
  }
  const remove = (k) => {
    setNight((n) => {
      const i = n.log.map((e) => e.k).lastIndexOf(k)
      return i < 0 ? n : { ...n, log: n.log.filter((_, j) => j !== i) }
    })
  }
  const reset = () => { setNight({ log: [] }); setConfirmReset(false); setNow(Date.now()) }

  const nudge = !stale && stats.lastHour >= 4 && !stats.waterLastHour

  return (
    <motion.div className="planner bc" role="dialog" aria-modal="true" aria-labelledby="bc-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="pl-bar">
        <span className="pl-brand" id="bc-title">Booze counter</span>
        <button ref={closeRef} className="close pl-close" onClick={onClose} aria-label="Close the counter">✕</button>
      </div>
      <div className="pl-wrap bc-wrap">
        {stale && (
          <div className="bc-stale" role="status">
            <p>This count is from {new Date(stats.first).toLocaleDateString('en-IN', { weekday: 'long' })} night.</p>
            <div className="bc-row">
              <button className="big-btn" onClick={() => setSharing(true)}>Share it</button>
              <button className="ghost-btn bc-ghost" onClick={reset}>Start a new night</button>
            </div>
          </div>
        )}

        <section className="bc-total" aria-live="polite">
          <motion.b key={stats.drinks} initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }}>{stats.drinks}</motion.b>
          <div>
            <h2>{stats.drinks === 1 ? 'drink' : 'drinks'} tonight</h2>
            <p>
              {log.length === 0
                ? 'Tap a glass every time you pour one. Water counts too, just not as a drink.'
                : [`since ${fmtClock(stats.first)}`, fmtMins(stats.mins), stats.pace ? `one every ${stats.pace} min` : '', stats.water ? `${stats.water} water` : ''].filter(Boolean).join(' · ')}
            </p>
          </div>
        </section>

        <div className="bc-grid">
          {KINDS.map((k) => {
            const n = stats.count[k.id]
            return (
              <div key={k.id} className={`bc-tile${k.water ? ' water' : ''}`} style={{ '--c': k.color }}>
                <button className="bc-add" onClick={() => add(k.id)} aria-label={`Add a ${k.one}. ${n} so far`}>
                  <motion.span key={bump?.startsWith(k.id) ? bump : k.id} className="bc-glass" initial={{ y: bump?.startsWith(k.id) ? -10 : 0, rotate: bump?.startsWith(k.id) ? -8 : 0 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
                    <Glass k={k.id} size={44} />
                  </motion.span>
                  <b>{k.label}</b>
                  {k.note && <small>{k.note}</small>}
                </button>
                {n > 0 && <span className="bc-n" aria-hidden="true">{n}</span>}
                {n > 0 && <button className="bc-minus" onClick={() => remove(k.id)} aria-label={`Take back a ${k.one}`}>−</button>}
              </div>
            )
          })}
        </div>

        <AnimatePresence>
          {nudge && (
            <motion.p className="bc-nudge" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              That’s {stats.lastHour} in the last hour. A glass of water?
            </motion.p>
          )}
        </AnimatePresence>


        <div className="bc-actions">
          <button className="big-btn bc-share" disabled={!log.length} onClick={() => setSharing(true)}>Done? Share my night</button>
          {log.length > 0 && (confirmReset
            ? <span className="bc-row"><button className="ghost-btn bc-ghost bc-danger" onClick={reset}>Yes, clear it</button><button className="ghost-btn bc-ghost" onClick={() => setConfirmReset(false)}>Keep it</button></span>
            : <button className="ghost-btn bc-ghost" onClick={() => setConfirmReset(true)}>Start over</button>)}
        </div>
        <p className="bc-legal">Just for fun. It stays on this phone and nobody else sees it. Drink water, eat something, and never drink and drive.</p>
      </div>

      <AnimatePresence>
        {sharing && <NightShare log={log} stats={nightStats(log, now)} onClose={() => setSharing(false)} />}
      </AnimatePresence>
    </motion.div>
  )
}
