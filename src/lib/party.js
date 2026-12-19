// Party rooms in the browser: talking to /api/party, remembering which parties this phone
// hosts or has RSVPed to, turning RSVPs into a menu, and writing the messages people send.
import { buildPlan, spiritsOf, shoppingFor, tipsFor, inBar } from './match.js'
import { download } from './share.js'
import { partyTitle, whereText, partyAt, fmtDate, fmtTime, validTime } from './partyRules.js'

// ---------- the API ----------

async function api(method, path, { body, hostKey, guest } = {}) {
  const headers = {}
  if (body) headers['content-type'] = 'application/json'
  if (hostKey) headers['x-host-key'] = hostKey
  if (guest) headers['x-guest'] = guest
  let res
  try {
    res = await fetch(`/api/party${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' })
  } catch {
    throw Object.assign(new Error('offline'), { code: 'offline' })
  }
  let data = null
  try { data = await res.json() } catch { /* not JSON */ }
  if (!res.ok) throw Object.assign(new Error(data?.error || 'server'), { code: data?.error || 'server', status: res.status })
  return data
}

export const createParty = (body) => api('POST', '', { body })
export const loadParty = (id, auth) => api('GET', `/${id}`, auth)
export const saveParty = (id, hostKey, body) => api('PATCH', `/${id}`, { body, hostKey })
export const deleteParty = (id, hostKey) => api('DELETE', `/${id}`, { hostKey })
export const sendRsvp = (id, body) => api('POST', `/${id}/rsvp`, { body })
export const changeRsvp = (id, gid, auth, body) => api('PUT', `/${id}/rsvp/${gid}`, { body, ...auth })
export const removeGuest = (id, gid, hostKey) => api('DELETE', `/${id}/rsvp/${gid}`, { hostKey })

// What to tell someone when a call fails
export const errorText = (e) => ({
  offline: 'You’re offline. Check your internet and try again.',
  slow_down: 'That’s a lot in one go. Give it a few minutes and try again.',
  closed: 'RSVPs are closed for this party.',
  full: 'This party’s guest list is full.',
  taken: 'Someone already replied with that name.',
  not_listed: 'That name isn’t on the guest list.',
  not_found: 'Can’t find this party any more.',
  name: 'Add a name with at least one letter.',
  map: 'That’s not a Google Maps link.',
  date_past: 'That date’s gone. Pick today or later.',
  list: 'Add at least one name, or pick Anyone with the link.',
  menu: 'Something on the menu didn’t look right. Check the names and try again.',
  too_big: 'That’s a lot of words. Shorten the recipes a little and try again.',
}[e?.code] || 'Didn’t go through. Check your internet and try again.')

// ---------- what this phone remembers (no login anywhere) ----------

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {} } catch { return {} } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage unavailable */ } }

export const hostKeyFor = (id) => read('hb-host')[id] || ''
export const rememberHost = (id, key) => write('hb-host', { ...read('hb-host'), [id]: key })
export const guestFor = (id) => read('hb-guest')[id] || ''
export const rememberGuest = (id, gid, token) => write('hb-guest', { ...read('hb-guest'), [id]: `${gid}.${token}` })
export function forgetParty(id) {
  for (const k of ['hb-host', 'hb-guest']) {
    const all = read(k)
    delete all[id]
    write(k, all)
  }
}

// ---------- links ----------

// A party lives on the site it was made on, so its links use this page's own address
export const partyUrl = (id) => `${location.origin}/p/${id}`
export const hostUrl = (id, key) => `${partyUrl(id)}#host=${key}`

// ---------- RSVPs -> menu ----------

const ROOM_MENU = 4

const top = (counts, n) => Object.entries(counts || {}).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k)

// The planner's result for a party, sized and steered by who has said yes so far
export function roomPlan(p) {
  const a = p.agg
  const answers = { ...p.plan, n: Math.max(1, a.drinkers) }
  if (p.plan.m === 'have') {
    answers.s = [...new Set([...(p.plan.s || []), ...a.bottles])]
  } else {
    const crowd = top(a.spirits, 2)
    if ((p.plan.gp || !p.plan.sp?.length) && crowd.length) answers.sp = crowd
    answers.v = [...new Set([...(p.plan.v || []), ...top(a.flavours, 3)])].slice(0, 3)
  }
  const plan = buildPlan(answers)
  // The menu everyone sees is four drinks. With bottles already in the bar there can be dozens to
  // choose from, so take the four that suit the crowd best: ready-to-pour first, then by taste.
  if (plan.m === 'have') {
    const likes = top(a.flavours, 3)
    const crowd = top(a.spirits, 2)
    const score = (d) =>
      (likes.length ? likes.reduce((s, k) => s + d.flavor[k], 0) / likes.length : 3) +
      (spiritsOf(d).some((s) => crowd.includes(s)) ? 1.5 : 0) +
      (d.category === 'desi' ? 0.6 : d.category === 'classic' ? 0.3 : 0)
    const ranked = (list) => [...list].sort((x, y) => score(y) - score(x))
    const ready = plan.drinks.slice(0, plan.ready)
    plan.menu = [...ranked(ready), ...ranked(plan.drinks.slice(plan.ready))].slice(0, ROOM_MENU)
  } else {
    plan.menu = plan.drinks.slice(0, ROOM_MENU)
  }
  // Things the cocktail maths doesn't cover: beer for the beer drinkers, soft drinks for those not drinking
  plan.extras = []
  // One can a round for someone who only drinks beer; half that for someone who also picked a spirit
  if (a.beer > 0) {
    const only = a.beerOnly || 0
    const cans = only * plan.r + Math.ceil(((a.beer - only) * plan.r) / 2)
    plan.extras.push({ id: 'beer', where: 'liquor', name: 'Beer', main: `${cans} can${cans > 1 ? 's' : ''}`, hint: `for ${a.beer} who picked beer` })
  }
  if (a.nd > 0) {
    const litres = Math.max(1, Math.ceil(a.nd * 0.5 * plan.r))
    plan.extras.push({ id: 'soft', where: 'qc', name: 'Soda, juice and extra ice', main: `${litres} litre${litres > 1 ? 's' : ''}`, hint: `for ${a.nd} not drinking` })
  }
  if (plan.shop) for (const x of plan.extras) plan.shop.groups[x.where].push(x)
  return plan
}

// ---------- the host's final menu -> what to buy ----------

// How many of each drink on the host's menu to shop for. Every drinker has `rounds` drinks. A guest
// who tapped the drinks they're up for has theirs among those; everyone else, and every plus-one,
// is spread evenly across the menu. Drinkers are counted the way the server counts them: not those
// who aren't drinking, not those who only drink beer, and a "maybe" is half a person.
export function menuServes(p, drinks, rounds) {
  const total = Math.max(1, p.agg.drinkers) * rounds
  const share = drinks.map(() => 0)
  let byPicks = false
  const spread = (w, picks) => {
    const at = picks.length ? picks : share.map((_, k) => k)
    for (const k of at) share[k] += w / at.length
  }
  for (const g of p.guests || []) {
    if (g.status === 'out') continue
    const w = g.status === 'in' ? 1 : 0.5
    if (g.plus > 0) spread(w * g.plus, [])
    const sp = g.sp || []
    if (g.nd || (sp.length === 1 && sp[0] === 'beer')) continue
    // Picks for drinks that have since left the menu don't count
    const picks = drinks.map((d, k) => ((g.pk || []).includes(d.key) ? k : -1)).filter((k) => k >= 0)
    if (picks.length && picks.length < drinks.length) byPicks = true
    spread(w, picks)
  }
  const sum = share.reduce((x, y) => x + y, 0)
  // Round each drink up, and keep a couple of every drink on the menu even if nobody tapped it yet
  const least = Math.min(2, Math.ceil(total / drinks.length))
  const counts = share.map((s) => Math.max(least, Math.ceil((sum > 0 ? (total * s) / sum : total / drinks.length) - 1e-9)))
  return { total, counts, byPicks }
}

// The shopping list for the host's final menu (`final` is menuDrinks(): our drinks and the host's
// own). Our drinks are added up from their recipes. The host's own have no amounts, so they are
// listed with how many to make and the host buys for them.
export function finalShop(p, plan, final) {
  const { total, counts, byPicks } = menuServes(p, final, plan.r)
  const sized = final.map((d, k) => ({ d, n: counts[k] }))
  const ours = sized.filter((x) => !x.d.own)
  const shop = shoppingFor(ours.map((x) => x.d), Math.max(1, p.agg.drinkers), { rounds: plan.r, counts: ours.map((x) => x.n) })
  const groups = { liquor: [], qc: [], online: [], kitchen: [], ...shop.groups }
  // "I have the booze": the list still says how much the menu needs, and marks what's already in the bar
  if (plan.m === 'have') {
    const owned = new Set([...(plan.s || []), ...(plan.x || [])])
    for (const k of ['liquor', 'qc', 'online']) {
      for (const x of groups[k]) if (inBar(x.id, owned)) x.hint = [x.hint, 'in your bar'].filter(Boolean).join(' · ')
    }
  }
  // Beer for the beer drinkers, soft drinks for those not drinking (worked out in roomPlan)
  for (const x of plan.extras || []) groups[x.where].push(x)
  return {
    groups, total, byPicks,
    serves: sized.map(({ d, n }) => ({ key: d.key, name: d.name, n })),
    own: sized.filter((x) => x.d.own).map(({ d, n }) => ({ key: d.key, name: d.name, n, names: d.names || [] })),
    tips: tipsFor(ours.map((x) => x.d)),
  }
}

// ---------- words ----------

// A sticker for the occasion; चलो, party! when there isn't one we know
export function occasionSticker(p) {
  const o = (p.occasion || '').toLowerCase()
  if (/nye|new year|naya saal/.test(o)) return 'नया साल!'
  if (/birthday|bday|b'day/.test(o)) return 'हैप्पी बर्थडे!'
  if (/christmas|xmas/.test(o)) return 'मेरी क्रिसमस!'
  if (/diwali/.test(o)) return 'शुभ दीवाली!'
  if (/holi/.test(o)) return 'होली है!'
  if (/housewarming|house warming|griha/.test(o)) return 'नया घर!'
  return 'चलो, party!'
}

// "Riya is in." / "Riya and Kabir are in." / "Riya, Kabir + 6 more are in."
export function goingLine(going) {
  if (!going?.n) return ''
  const [a, b] = going.names
  if (going.n === 1) return `${a} is in.`
  if (going.n === 2 && b) return `${a} and ${b} are in.`
  return b ? `${a}, ${b} + ${going.n - 2} more are in.` : `${a} + ${going.n - 1} more are in.`
}

export const arriveText = (a) => ({ ontime: 'On time', late: 'Bit late', vlate: 'Fashionably late' }[a] || (validTime(a) ? `Around ${fmtTime(a)}` : ''))

const when = (p) => [fmtDate(p.date), fmtTime(p.time)].filter(Boolean).join(' · ')

export function inviteText(p) {
  // A line is left out when its detail was never filled in
  const facts = [
    when(p) && `📅 ${when(p)}`,
    partyAt(p) && `📍 ${partyAt(p)}`,
    p.booze === 'byob' && '🍾 BYOB, bring your favourite bottle',
  ].filter(Boolean)
  return [`🎉 You're invited to *${partyTitle(p)}*!`, '', ...facts, '', 'Tap to RSVP 👇', partyUrl(p.id), '', 'Aana zaroor! 🥳'].join('\n')
}

// The final menu, for the group chat. Drinks of the host's own get what's in them, in brackets.
export function menuText(p, drinks) {
  const lines = drinks.map((d) => `• *${d.name}*${d.own && d.names.length ? ` (${d.names.slice(0, 4).join(', ').toLowerCase()})` : ''}`)
  return [
    `🍸 The menu for *${partyTitle(p)}*`, '', ...lines, '',
    ...(when(p) ? [`📅 ${when(p)}`] : []),
    'Tap the link and pick what you’re drinking 👇', partyUrl(p.id), '', 'Cheers! 🥂',
  ].join('\n')
}

export function reminderText(p) {
  const on = [fmtDate(p.date) && `on ${fmtDate(p.date)}`, fmtTime(p.time) && `at ${fmtTime(p.time)}`].filter(Boolean).join(' ')
  return [`⏰ *${partyTitle(p)}* is ${on || 'coming up'}!`, 'Coming? RSVP here 👇', partyUrl(p.id)].join('\n')
}

export const hostLinkText = (p, key) =>
  [`🔑 Your host link for *${partyTitle(p)}*. Keep it safe, it's your only way back in:`, hostUrl(p.id, key)].join('\n')

export const goingText = (p) => [`I'm going to *${partyTitle(p)}* 🎉`, `Throwing your own? ${location.origin}`].join('\n')

export const sorryText = () => 'Sorry, can’t make it to your houseBARty 😭 Next time, pakka!'

// ---------- calendar ----------

const pad = (n) => String(n).padStart(2, '0')
const stamp = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`

// Start and end as calendar stamps: four hours from the start time, or the whole day if no time was set
function span(p) {
  const day = p.date.replace(/-/g, '')
  if (!p.time) {
    const next = new Date(`${p.date}T00:00:00`)
    next.setDate(next.getDate() + 1)
    return { allDay: true, start: day, end: `${next.getFullYear()}${pad(next.getMonth() + 1)}${pad(next.getDate())}` }
  }
  const start = new Date(`${p.date}T${p.time}:00`)
  return { allDay: false, start: stamp(start), end: stamp(new Date(start.getTime() + 4 * 3600e3)) }
}

export function googleCalendarUrl(p) {
  const { start, end } = span(p)
  const q = new URLSearchParams({ action: 'TEMPLATE', text: partyTitle(p), dates: `${start}/${end}`, details: `RSVP and menu: ${partyUrl(p.id)}`, location: whereText(p) })
  return `https://calendar.google.com/calendar/render?${q}`
}

export function downloadIcs(p) {
  const { allDay, start, end } = span(p)
  const text = (s) => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//houseBARty//party//EN', 'BEGIN:VEVENT',
    `UID:${p.id}@housebarty.com`, `DTSTAMP:${stamp(new Date())}`,
    allDay ? `DTSTART;VALUE=DATE:${start}` : `DTSTART:${start}`,
    allDay ? `DTEND;VALUE=DATE:${end}` : `DTEND:${end}`,
    `SUMMARY:${text(partyTitle(p))}`, whereText(p) && `LOCATION:${text(whereText(p))}`,
    `DESCRIPTION:${text(`RSVP and menu: ${partyUrl(p.id)}`)}`, 'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean).join('\r\n')
  download(new Blob([ics], { type: 'text/calendar' }), 'housebarty-party.ics')
}
