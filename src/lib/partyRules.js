// The rules for party rooms that the site and the Netlify functions must agree on:
// field limits, how text is cleaned, which links are allowed, and how a party's title,
// date and place are written. No browser or server code in here, so both can import it.

export const LIMITS = { name: 30, occasion: 30, title: 40, where: 60, map: 400, list: 60, guests: 150, plus: 3 }

export const ID_RE = /^[a-z]+-[a-z]+-[a-z2-9]{5}$/

// What a guest (or the host) can say they drink. `rum`, `wine` etc. are the planner's spirit families.
export const GUEST_SPIRITS = [
  ['gin', 'Gin'], ['vodka', 'Vodka'], ['rum', 'Rum'], ['whisky', 'Whisky'],
  ['tequila', 'Tequila'], ['feni', 'Feni'], ['wine', 'Wine'], ['beer', 'Beer'],
]
// The host picks which of those guests can choose from. New invites start with the everyday ones.
export const DEFAULT_OFFER = ['gin', 'vodka', 'rum', 'whisky', 'wine', 'beer']
// An empty list (parties made before the host could choose) means everything is on offer
export const offerOf = (p) => (p?.offer?.length ? GUEST_SPIRITS.filter(([id]) => p.offer.includes(id)) : GUEST_SPIRITS)

// Bottles a guest can bring to a BYOB party. The ids are ingredient ids, except beer and unsure.
export const BRING = [
  ['gin', 'Gin'], ['vodka', 'Vodka'], ['whiteRum', 'White rum'], ['darkRum', 'Dark rum'],
  ['whisky', 'Whisky'], ['tequila', 'Tequila'], ['feni', 'Feni'], ['redWine', 'Wine'], ['beer', 'Beer'], ['unsure', 'Not sure yet'],
]

export const ARRIVE = [['ontime', 'On time'], ['late', 'Bit late'], ['vlate', 'Fashionably late']]

export const FLAVOURS = ['sweet', 'sour', 'spicy', 'fruity', 'fizzy', 'strong']
// Invite card designs (src/data/inviteThemes.js has the looks). 'house' is the default.
export const THEMES = ['house', 'christmas', 'newyear', 'birthday', 'disco', 'sundowner', 'cocktail', 'filmy', 'tropical']

// Plain text only: no control characters, no angle brackets, single spaces, cut to length
export const cleanText = (v, max) =>
  String(v ?? '')
    .normalize('NFC')
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)

export const hasLetter = (s) => /\p{L}/u.test(s)

// Only Google Maps links are accepted, so an invite can't be used to pass around other links.
// '' = nothing given, null = given but not a Maps link, otherwise the cleaned link.
export function cleanMap(v) {
  const raw = String(v ?? '').trim()
  if (!raw) return ''
  if (raw.length > LIMITS.map) return null
  let url
  try { url = new URL(raw) } catch { return null }
  if (url.protocol !== 'https:' || url.username || url.password) return null
  const host = url.hostname.toLowerCase()
  const path = url.pathname
  const ok =
    host === 'maps.app.goo.gl' ||
    host === 'maps.google.com' ||
    (host === 'goo.gl' && path.startsWith('/maps')) ||
    (/^(www\.)?google\.(com|co\.in)$/.test(host) && path.startsWith('/maps'))
  return ok ? url.href : null
}

export const validDate = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const d = new Date(`${s}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}
// Dates are typed as dd/mm/yyyy. "31/12/2026" -> "2026-12-31"; '' when empty; null when it
// isn't a full, real date yet.
export function parseDmy(text) {
  const t = String(text || '').trim()
  if (!t) return ''
  const m = t.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!m) return null
  const ymd = `${m[3]}-${m[2]}-${m[1]}`
  return validDate(ymd) ? ymd : null
}
export const toDmy = (ymd) => (validDate(ymd || '') ? `${ymd.slice(8)}/${ymd.slice(5, 7)}/${ymd.slice(0, 4)}` : '')
// Puts the slashes in as someone types the digits
export const typeDmy = (v) => {
  const d = String(v).replace(/\D/g, '').slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/')
}

export const validTime = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s)

export const addDays = (ymd, n) => {
  const d = new Date(`${ymd}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

// A party is deleted 30 days after its date, or 60 days after it was made if it has no date
export const deleteDay = (p) => (p.date ? addDays(p.date, 30) : addDays(String(p.created).slice(0, 10), 60))

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// 2026-12-31 -> "Thu, 31 Dec"
export function fmtDate(ymd, { year = false } = {}) {
  if (!ymd || !validDate(ymd)) return ''
  const d = new Date(`${ymd}T00:00:00Z`)
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${year ? ` ${d.getUTCFullYear()}` : ''}`
}

// 21:00 -> "9 pm", 21:30 -> "9:30 pm"
export function fmtTime(hm) {
  if (!hm || !validTime(hm)) return ''
  const [h, m] = hm.split(':').map(Number)
  const h12 = h % 12 || 12
  return `${h12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`
}

// "Asha’s NYE houseBARty", or the host's own title if they wrote one
export const partyTitle = (p) => p.title || `${p.name}’s ${p.occasion ? `${p.occasion} ` : ''}houseBARty`

// The host's "My home" reads as "Asha’s place" to everyone else
export const whereText = (p) => (/^my (home|place|house)$/i.test(p.where || '') ? `${p.name}’s place` : p.where || '')

// Only a BYOB party says anything about drinks; any other party is just a party
export const boozeLabel = (p) => (p.booze === 'byob' ? 'BYOB' : '')
// "Party at Riya’s place", for the invite message and the link preview
export const partyAt = (p) => (whereText(p) ? `Party at ${whereText(p)}` : '')

// "Thu, 31 Dec · 9 pm · Bandra West · BYOB" with only the parts that were filled in
export const factsLine = (p) => [fmtDate(p.date), fmtTime(p.time), partyAt(p), boozeLabel(p)].filter(Boolean).join(' · ')

// The first word of a name, for "Riya, Kabir + 6 more are in"
export const firstName = (name) => String(name || '').split(' ')[0]
