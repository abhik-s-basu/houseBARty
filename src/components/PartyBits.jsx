// Small pieces shared by the invite screens in the planner and the party page:
// the text field, the "Optional" tag, the on/off switch, and the "what do you drink" chips.
import { useId, useState } from 'react'
import { FLAVOR_AXES } from '../data/drinks.js'
import { GUEST_SPIRITS, LIMITS, cleanText, hasLetter, fmtDate } from '../lib/partyRules.js'

export const flip = (list = [], v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

// A question's label with the small "Optional" tag under it
export function Label({ children, optional, htmlFor, id }) {
  return (
    <div className="pr-label">
      <label htmlFor={htmlFor} id={id}>{children}</label>
      {optional && <span className="pr-opt">Optional</span>}
    </div>
  )
}

export function Field({ label, optional, value, onChange, placeholder, helper, error, max, type = 'text', inputMode, min, autoFocus }) {
  const id = useId()
  return (
    <div className="pr-field">
      <Label htmlFor={id} optional={optional}>{label}</Label>
      <input
        id={id}
        className={`pr-input ${error ? 'bad' : ''}`}
        type={type}
        inputMode={inputMode}
        value={value}
        min={min}
        maxLength={max}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete="off"
        aria-invalid={!!error}
        aria-describedby={helper || error ? `${id}-h` : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {(error || helper) && <p id={`${id}-h`} className={error ? 'pr-error' : 'pr-helper'}>{error || helper}</p>}
    </div>
  )
}

// A card with an On / Off pill. The card stays outlined; only the pill changes.
export function Switch({ label, note, on, onChange }) {
  return (
    <button type="button" className="pl-opt pr-switch" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span><b>{label}</b>{note && <small>{note}</small>}</span>
      <i className={`pr-pill ${on ? 'on' : ''}`}>{on ? 'On' : 'Off'}</i>
    </button>
  )
}

export function Chip({ on, onClick, children, className = '' }) {
  return (
    <button type="button" className={`pl-chip ${on ? 'on' : ''} ${className}`} aria-pressed={on} onClick={onClick}>
      {on && <span aria-hidden="true">✓ </span>}{children}
    </button>
  )
}

// Dates as yyyy-mm-dd in the host's own time zone
const ymdOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const todayYmd = () => ymdOf(new Date())
const STRIP_DAYS = 21

// The party date, tapped rather than typed: the next three weeks as a strip of day tiles
// (weekends stand out), "Pick another date" for a calendar, and "No date yet".
export function DatePick({ value, onChange, label = 'Date', optional = true, error }) {
  const id = useId()
  const days = Array.from({ length: STRIP_DAYS }, (_, i) => {
    const d = new Date()
    d.setHours(12, 0, 0, 0)
    d.setDate(d.getDate() + i)
    return d
  })
  const inStrip = days.some((d) => ymdOf(d) === value)
  const [other, setOther] = useState(!!value && !inStrip)
  return (
    <div className="pr-block">
      <Label optional={optional} id={id}>{label}</Label>
      <div className="dp-strip" role="radiogroup" aria-labelledby={id}>
        {days.map((d, i) => {
          const ymd = ymdOf(d)
          const on = value === ymd
          const weekend = d.getDay() === 0 || d.getDay() === 5 || d.getDay() === 6
          return (
            <button
              key={ymd} type="button" role="radio" aria-checked={on}
              aria-label={i === 0 ? `Today, ${fmtDate(ymd)}` : i === 1 ? `Tomorrow, ${fmtDate(ymd)}` : fmtDate(ymd)}
              className={`dp-day${on ? ' on' : ''}${weekend ? ' wk' : ''}`}
              onClick={() => { setOther(false); onChange(on ? '' : ymd) }}
            >
              <small>{i === 0 ? 'Today' : i === 1 ? 'Tmrw' : d.toLocaleDateString('en-IN', { weekday: 'short' })}</small>
              <b>{d.getDate()}</b>
              <small>{d.toLocaleDateString('en-IN', { month: 'short' })}</small>
            </button>
          )
        })}
      </div>
      <div className="pl-chipset dp-more">
        <Chip on={other} onClick={() => setOther(!other)}>{other && value && !inStrip ? fmtDate(value) : 'Pick another date'}</Chip>
        {optional && <Chip on={!value && !other} onClick={() => { setOther(false); onChange('') }}>No date yet</Chip>}
      </div>
      {other && (
        <input
          type="date" className="pr-input pr-time dp-input" aria-label="Party date" min={todayYmd()}
          value={value} onChange={(e) => onChange(e.target.value)}
        />
      )}
      {error && <p className="pr-error">{error}</p>}
    </div>
  )
}

// The host's pick of spirits guests can choose from on the RSVP
export function SpiritOffer({ value, onChange }) {
  return (
    <div className="pr-block pr-offer">
      <Label>Spirits guests can pick from</Label>
      <p className="pr-helper">Only these show up when guests say what they’re drinking. Leave out what you won’t have.</p>
      <div className="pl-chipset">
        {GUEST_SPIRITS.map(([id, text]) => <Chip key={id} on={value.includes(id)} onClick={() => onChange(flip(value, id))}>{text}</Chip>)}
      </div>
      {value.length === 0 && <p className="pr-error">Pick at least one, or switch off “What they’re drinking”.</p>}
    </div>
  )
}

// "What are you drinking?" for the host and for guests.
// value = { sp: [], nd: false, any: false, v: [] }
export function DrinkPrefs({ value, onChange, spirits = GUEST_SPIRITS, title = 'What are you drinking?', flavourTitle = 'Any flavours you love?' }) {
  const { sp = [], nd = false, any = false, v = [] } = value
  const set = (patch) => onChange({ sp, nd, any, v, ...patch })
  return (
    <>
      <div className="pr-block">
        <Label optional>{title}</Label>
        <div className="pl-chipset">
          {spirits.map(([id, text]) => (
            <Chip key={id} on={sp.includes(id)} onClick={() => set({ sp: flip(sp, id), nd: false, any: false })}>{text}</Chip>
          ))}
          <Chip on={any} onClick={() => set({ any: !any, sp: [], nd: false })}>Anything goes</Chip>
          <Chip className="pr-nd" on={nd} onClick={() => set({ nd: !nd, sp: [], any: false, v: [] })}>Not drinking tonight</Chip>
        </div>
      </div>
      {!nd && (
        <div className="pr-block">
          <Label optional>{flavourTitle}</Label>
          <div className="chips pl-chips">
            {FLAVOR_AXES.map((ax) => {
              const on = v.includes(ax.key)
              return (
                <button key={ax.key} type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} style={{ '--c': ax.color }} onClick={() => set({ v: flip(v, ax.key) })}>
                  <b>{ax.vibe}</b>{ax.vibe !== ax.label && <> {ax.label.toLowerCase()}</>}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}

// Guest names for a guest-list-only party: type, then Enter or a comma turns them into chips
export function NamesBox({ names, onChange, error }) {
  const [text, setText] = useState('')
  const id = useId()
  const add = (raw) => {
    const next = [...names]
    for (const part of raw.split(/[,\n]/)) {
      const n = cleanText(part, LIMITS.name)
      if (n && hasLetter(n) && !next.some((x) => x.toLowerCase() === n.toLowerCase()) && next.length < LIMITS.list) next.push(n)
    }
    onChange(next)
    setText('')
  }
  return (
    <div className="pr-field">
      <Label htmlFor={id}>Guest names</Label>
      <input
        id={id}
        className={`pr-input ${error ? 'bad' : ''}`}
        value={text}
        placeholder="Riya, Kabir, Meera…"
        autoComplete="off"
        onChange={(e) => (/[,\n]/.test(e.target.value) ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(text) } }}
        onBlur={() => text.trim() && add(text)}
        onPaste={(e) => { e.preventDefault(); add(`${text},${e.clipboardData.getData('text')}`) }}
      />
      <p className={error ? 'pr-error' : 'pr-helper'}>{error || 'Commas or Enter between names. You can add more later.'}</p>
      {names.length > 0 && (
        <div className="pl-chipset pr-names">
          {names.map((n) => (
            <button key={n} type="button" className="pl-chip on" onClick={() => onChange(names.filter((x) => x !== n))} aria-label={`Remove ${n}`}>
              {n} <span aria-hidden="true">✕</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
