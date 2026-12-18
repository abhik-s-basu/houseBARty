// Party rooms: everything the /api/party endpoints do, written against a tiny store interface
// so the same code runs on Netlify Blobs (netlify/functions/party.mjs) and on a local file
// while developing (scripts/dev-api.mjs).
//
//   store.get(key)                    -> { data, etag } | null
//   store.set(key, data, { etag })    -> false if someone else wrote in between (try again)
//   store.set(key, data, { isNew })   -> false if the key already exists
//   store.del(key), store.list(prefix) -> [keys]
//
// One party is one record: its details, the host's hashed key and every RSVP. Nobody logs in.
// The host holds a secret key (in their link, after the #), each guest holds a token for their
// own RSVP. Guests never receive anything about other guests beyond first names, and the Maps
// link only after they have RSVPed.
import { createHash, randomInt, timingSafeEqual } from 'node:crypto'
import { ROOM_ING, ROOM_VIBE, ROOM_TAIL, ROOM_TAIL_LEN } from '../../src/data/roomWords.js'
import { BAR_SPIRITS, BAR_MIXERS, SPIRITS } from '../../src/data/ingredients.js'
import {
  LIMITS, ID_RE, GUEST_SPIRITS, BRING, ARRIVE, FLAVOURS, THEMES,
  cleanText, cleanMap, hasLetter, validDate, validTime, addDays, deleteDay,
  partyTitle, factsLine, firstName,
} from '../../src/lib/partyRules.js'
import { cleanMenu, guestMenu, menuKey, MENU_MAX } from '../../src/lib/partyMenu.js'
import catalog from '../../src/data/catalog/drinks.json' with { type: 'json' }

const DRINK_IDS = new Set(catalog.drinks.map((d) => d.id))

const KEY_ABC = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const MAX_BODY = 8000
const ROUNDS = [1, 2, 3, 4, 5]
// The planner's "What kind of cocktails?" choices (src/components/Planner.jsx)
const STYLES = ['desi', 'classic', 'call', 'mule', 'winter', 'mix']
const PER_DAY = { create: 20, rsvp: 80 }
const MISSES_PER_HOUR = 60

class Halt extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code }
}

const json = (status, data) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  })

const sha = (s) => createHash('sha256').update(s).digest('hex')
const rand = (n, abc) => Array.from({ length: n }, () => abc[randomInt(abc.length)]).join('')
const same = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b))
  return x.length === y.length && timingSafeEqual(x, y)
}
const pick = (list, allowed, max) => [...new Set((Array.isArray(list) ? list : []).filter((x) => allowed.includes(x)))].slice(0, max)
const keyOf = (id) => `party/${id}`
const today = (now) => now.toISOString().slice(0, 10)

// ---------- limits per network address (the address itself is never stored, only a daily hash) ----------

async function bump(store, now, ip, kind, limit) {
  if (!ip) return
  const day = today(now)
  const bucket = kind === 'miss' ? `m${now.getUTCHours()}` : kind
  const key = `rl/${day}/${bucket}-${sha(`${ip}|${day}`).slice(0, 20)}`
  const cur = await store.get(key)
  const n = (cur?.data?.n || 0) + 1
  if (n > limit) throw new Halt(429, 'slow_down')
  await store.set(key, { n })
}

// ---------- reading and checking what people send ----------

async function readBody(req) {
  if (!(req.headers.get('content-type') || '').includes('application/json')) throw new Halt(415, 'json_only')
  const text = await req.text()
  if (text.length > MAX_BODY) throw new Halt(413, 'too_big')
  let b
  try { b = JSON.parse(text) } catch { throw new Halt(400, 'bad_json') }
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Halt(400, 'bad_json')
  // A hidden field that people never fill in and form-filling bots usually do
  if (b.website) throw new Halt(400, 'bad_json')
  return b
}

function cleanList(list) {
  const seen = new Set()
  const out = []
  for (const raw of Array.isArray(list) ? list : []) {
    const n = cleanText(raw, LIMITS.name)
    if (!n || !hasLetter(n) || seen.has(n.toLowerCase())) continue
    seen.add(n.toLowerCase())
    out.push(n)
    if (out.length >= LIMITS.list) break
  }
  return out
}

// The host's details and settings. `b` may hold only some fields (an edit); the rest stay as they were.
function details(b, base, { fresh, now }) {
  const out = { ...base }
  if ('name' in b || fresh) {
    out.name = cleanText(b.name, LIMITS.name)
    if (!hasLetter(out.name)) throw new Halt(400, 'name')
  }
  if ('occasion' in b) out.occasion = cleanText(b.occasion, LIMITS.occasion)
  if ('title' in b) out.title = cleanText(b.title, LIMITS.title)
  // The invite card's design; anything unknown falls back to the house look
  if ('theme' in b) out.theme = THEMES.includes(b.theme) ? b.theme : 'house'
  if ('date' in b) {
    out.date = b.date ? String(b.date) : ''
    if (out.date && !validDate(out.date)) throw new Halt(400, 'date')
    // A day of slack, because the server's clock is not the host's time zone
    if (out.date && out.date !== base.date && out.date < addDays(today(now), -1)) throw new Halt(400, 'date_past')
  }
  if ('time' in b) {
    out.time = b.time ? String(b.time) : ''
    if (out.time && !validTime(out.time)) throw new Halt(400, 'time')
  }
  if ('where' in b) out.where = cleanText(b.where, LIMITS.where)
  if ('map' in b) {
    const m = cleanMap(b.map)
    if (m === null) throw new Halt(400, 'map')
    out.map = m
  }
  // The spirits guests may pick from; empty means all of them
  if ('offer' in b) out.offer = pick(b.offer, GUEST_SPIRITS.map((x) => x[0]), GUEST_SPIRITS.length)
  if ('ask' in b) out.ask = { drinks: !!b.ask?.drinks, arrive: !!b.ask?.arrive, plus: !!b.ask?.plus }
  if ('open' in b) out.open = !!b.open
  if ('list' in b) out.list = cleanList(b.list)
  if ('showNames' in b) out.showNames = !!b.showNames
  if ('closed' in b) out.closed = !!b.closed
  // The menu follows every RSVP, so guests only see it once the host says it's settled
  if ('menuOut' in b) out.menuOut = !!b.menuOut
  // The host's final menu: catalog drinks and their own creations (src/lib/partyMenu.js)
  if ('menu' in b) {
    try { out.menu = cleanMenu(b.menu, DRINK_IDS) } catch { throw new Halt(400, 'menu') }
  }
  if (!out.open && !out.list.length) throw new Halt(400, 'list')
  return out
}

// The drinks side: who is getting the booze, and the planner's answers
function cleanPlan(b) {
  const booze = ['have', 'buy', 'byob'].includes(b.booze) ? b.booze : 'buy'
  const p = b.plan && typeof b.plan === 'object' ? b.plan : {}
  const r = ROUNDS.includes(p.r) ? p.r : 2
  if (booze === 'buy') {
    return {
      booze,
      plan: {
        m: 'buy', r,
        v: pick(p.v, FLAVOURS, 6),
        sp: pick(p.sp, SPIRITS.map((s) => s.key), 6),
        e: ['Easy', 'Medium', 'Hard'].includes(p.e) ? p.e : 'Medium',
        st: STYLES.includes(p.st) ? p.st : 'mix',
        gp: !!p.gp,
      },
    }
  }
  return { booze, plan: { m: 'have', r, s: pick(p.s, BAR_SPIRITS, 20), x: pick(p.x, BAR_MIXERS, 40) } }
}

// One RSVP. Only the questions the host switched on are kept.
function cleanGuest(b, party, { host = false, fixedName = '' } = {}) {
  const g = {}
  g.status = host ? 'in' : b.status
  if (!['in', 'maybe', 'out'].includes(g.status)) throw new Halt(400, 'status')
  g.name = fixedName || cleanText(b.name, LIMITS.name)
  if (!hasLetter(g.name)) throw new Halt(400, 'name')
  const coming = g.status !== 'out'
  const n = Number.parseInt(b.plus, 10)
  g.plus = coming && !host && party.ask.plus && party.open && n > 0 ? Math.min(n, LIMITS.plus) : 0
  if (coming && (party.ask.drinks || host)) {
    g.nd = !!b.nd
    g.any = !g.nd && !!b.any
    // Guests choose only from what the host offers; the host can say anything
    const allowed = host || !party.offer?.length ? GUEST_SPIRITS.map((x) => x[0]) : party.offer
    g.sp = g.nd ? [] : pick(b.sp, allowed, GUEST_SPIRITS.length)
    g.v = g.nd ? [] : pick(b.v, FLAVOURS, 6)
  }
  // The drinks on the host's menu a guest is up for, once the menu is out
  if (coming && party.menuOut && party.menu?.length) g.pk = pick(b.pk, party.menu.map(menuKey), MENU_MAX)
  if (coming && party.booze === 'byob' && !host) g.bring = pick(b.bring, BRING.map((x) => x[0]), 9)
  if (coming && party.ask.arrive && !host) {
    const a = String(b.arrive || '')
    g.arrive = ARRIVE.some((x) => x[0] === a) || validTime(a) ? a : ''
  }
  return g
}

// ---------- what goes back to the browser ----------

// Totals the menu is built from. No names, nothing that points at one person.
function totals(p) {
  let people = 0, notDrinking = 0, beerOnly = 0, beer = 0
  const spirits = {}, flavours = {}, picks = {}, bottles = new Set()
  const count = { in: 0, maybe: 0, out: 0, plus: 0 }
  for (const g of p.guests) {
    if (g.status === 'out') { count.out += 1; continue }
    const w = g.status === 'in' ? 1 : 0.5
    count[g.status] += 1 + g.plus
    if (g.status === 'in') count.plus += g.plus
    people += w * (1 + g.plus)
    if (g.nd) notDrinking += w
    const sp = g.sp || []
    if (sp.includes('beer')) { beer += w; if (sp.length === 1) beerOnly += w }
    for (const s of sp) if (s !== 'beer') spirits[s] = (spirits[s] || 0) + w
    for (const v of g.v || []) flavours[v] = (flavours[v] || 0) + w
    for (const id of g.bring || []) if (id !== 'unsure' && id !== 'beer') bottles.add(id)
    for (const k of g.pk || []) picks[k] = (picks[k] || 0) + 1
  }
  const head = Math.ceil(people)
  const nd = Math.round(notDrinking)
  // beer = everyone who picked beer; beerOnly = those who picked nothing else (they skip the cocktails)
  const only = Math.round(beerOnly)
  return {
    count, head, nd,
    beer: Math.max(only, Math.ceil(beer)),
    beerOnly: only,
    drinkers: Math.max(0, head - nd - only),
    spirits, flavours, picks,
    bottles: [...bottles],
  }
}

const guestRow = (g) => {
  const { th, ...rest } = g
  return rest
}

function view(p, { me = null, host = false } = {}) {
  const others = p.guests.filter((g) => !g.host && g.status === 'in')
  const out = {
    id: p.id, name: p.name, occasion: p.occasion, title: p.title, date: p.date, time: p.time, where: p.where,
    hasMap: !!p.map, theme: p.theme || 'house', offer: p.offer || [], booze: p.booze, plan: p.plan, ask: p.ask, open: p.open, closed: p.closed, showNames: p.showNames, menuOut: !!p.menuOut,
    menu: host ? p.menu || null : p.menuOut ? guestMenu(p.menu) : null,
    agg: totals(p),
  }
  if (!p.open) {
    const taken = new Set(p.guests.filter((g) => !g.host).map((g) => g.name.toLowerCase()))
    out.list = p.list.map((n) => ({ n, taken: taken.has(n.toLowerCase()) }))
  }
  if (p.showNames || host) {
    out.going = { names: others.slice(0, 12).map((g) => firstName(g.name)), n: others.reduce((s, g) => s + 1 + g.plus, 0) }
  }
  if (me) {
    out.me = guestRow(me)
    if (me.status !== 'out' && p.map) out.map = p.map
  }
  if (host) {
    out.host = true
    out.map = p.map
    out.guests = p.guests.map(guestRow)
    out.deleteOn = deleteDay(p)
    out.created = p.created
  }
  return out
}

// ---------- reading and changing one party ----------

const expired = (p, now) => deleteDay(p) < today(now)

async function load(store, id, now) {
  if (!ID_RE.test(id)) return null
  const rec = await store.get(keyOf(id))
  if (!rec) return null
  if (expired(rec.data, now)) { await store.del(keyOf(id)); return null }
  return rec
}

// Read, change, write. If someone else wrote in between, read again and redo the change.
// `check` re-reads after the write and makes sure the change is really there.
async function change(store, id, now, fn, check) {
  for (let attempt = 0; attempt < 30; attempt++) {
    // Several people replying in the same second: wait a random moment so they stop colliding
    if (attempt) await new Promise((r) => setTimeout(r, Math.random() * 40 * Math.min(attempt, 8)))
    const rec = await load(store, id, now)
    if (!rec) throw new Halt(404, 'not_found')
    const result = await fn(rec.data)
    if (!(await store.set(keyOf(id), rec.data, { etag: rec.etag }))) continue
    if (check) {
      const again = await store.get(keyOf(id))
      if (!again || !check(again.data)) continue
    }
    return { party: rec.data, result }
  }
  throw new Halt(503, 'busy')
}

const isHost = (req, p) => {
  const key = req.headers.get('x-host-key') || ''
  return key.length >= 20 && same(sha(key), p.hostHash)
}

function guestFrom(req, p) {
  const [gid, token] = (req.headers.get('x-guest') || '').split('.')
  if (!gid || !token) return null
  const g = p.guests.find((x) => x.gid === gid && !x.host)
  return g && same(sha(token), g.th) ? g : null
}

// ---------- the endpoints ----------

async function create(req, { store, ip, now }) {
  const b = await readBody(req)
  await bump(store, now, ip, 'create', PER_DAY.create)
  const base = { theme: 'house', occasion: '', title: '', date: '', time: '', where: '', map: '', ask: { drinks: true, arrive: true, plus: true }, open: true, list: [], showNames: true, closed: false, menuOut: false }
  const d = details(b, base, { fresh: true, now })
  const { booze, plan } = cleanPlan(b)
  const hostKey = rand(32, KEY_ABC)
  const p = {
    v: 1, created: now.toISOString(), hostHash: sha(hostKey), ...d, booze, plan,
    // The host is at the party too: first row, counted as in. Their spirit picks stand in for what they drink.
    guests: [{ gid: 'host', host: true, name: d.name, status: 'in', plus: 0, nd: false, any: false, sp: plan.m === 'buy' ? [...plan.sp] : [], v: [], at: now.toISOString() }],
  }
  for (let attempt = 0; attempt < 6; attempt++) {
    p.id = `${ROOM_ING[randomInt(ROOM_ING.length)][0]}-${ROOM_VIBE[randomInt(ROOM_VIBE.length)][0]}-${rand(ROOM_TAIL_LEN, ROOM_TAIL)}`
    if (await store.set(keyOf(p.id), p, { isNew: true })) return json(201, { id: p.id, hostKey, party: view(p, { host: true }) })
  }
  throw new Halt(503, 'busy')
}

async function read(req, id, { store, ip, now }) {
  const rec = await load(store, id, now)
  if (!rec) {
    await bump(store, now, ip, 'miss', MISSES_PER_HOUR)
    throw new Halt(404, 'not_found')
  }
  const p = rec.data
  // ?og=1 is asked for by the link-preview function: just the two lines a preview shows
  if (new URL(req.url).searchParams.has('og')) {
    return json(200, { title: `You’re invited to ${partyTitle(p)}`, description: `${factsLine(p)}. Tap to RSVP.`, theme: p.theme || 'house' })
  }
  if (req.headers.get('x-host-key')) {
    if (!isHost(req, p)) throw new Halt(403, 'not_host')
    return json(200, view(p, { host: true }))
  }
  return json(200, view(p, { me: guestFrom(req, p) }))
}

async function edit(req, id, ctx) {
  const b = await readBody(req)
  const { party } = await change(ctx.store, id, ctx.now, (p) => {
    if (!isHost(req, p)) throw new Halt(403, 'not_host')
    Object.assign(p, details(b, p, { fresh: false, now: ctx.now }))
    p.guests[0].name = p.name
    // The host can change how many rounds the shopping list is sized for
    if (ROUNDS.includes(b.r)) p.plan.r = b.r
  })
  return json(200, view(party, { host: true }))
}

async function remove(req, id, { store, now }) {
  const rec = await load(store, id, now)
  if (!rec) throw new Halt(404, 'not_found')
  if (!isHost(req, rec.data)) throw new Halt(403, 'not_host')
  await store.del(keyOf(id))
  return json(200, { ok: true })
}

async function rsvpNew(req, id, ctx) {
  const b = await readBody(req)
  await bump(ctx.store, ctx.now, ctx.ip, 'rsvp', PER_DAY.rsvp)
  const gid = rand(10, ROOM_TAIL)
  const token = rand(24, KEY_ABC)
  const { party } = await change(ctx.store, id, ctx.now, (p) => {
    if (p.closed) throw new Halt(403, 'closed')
    if (p.guests.length > LIMITS.guests) throw new Halt(403, 'full')
    const g = cleanGuest(b, p)
    if (!p.open) {
      const listed = p.list.find((n) => n.toLowerCase() === g.name.toLowerCase())
      if (!listed) throw new Halt(403, 'not_listed')
      if (p.guests.some((x) => !x.host && x.name.toLowerCase() === listed.toLowerCase())) throw new Halt(409, 'taken')
      g.name = listed
    }
    p.guests.push({ gid, th: sha(token), ...g, at: ctx.now.toISOString() })
  }, (p) => p.guests.some((x) => x.gid === gid))
  return json(201, { gid, token, party: view(party, { me: party.guests.find((x) => x.gid === gid) }) })
}

async function rsvpEdit(req, id, gid, ctx) {
  const b = await readBody(req)
  const at = ctx.now.toISOString()
  let asHost = false
  const { party } = await change(ctx.store, id, ctx.now, (p) => {
    // The host changes their own row with the host key; a guest changes theirs with their token
    asHost = gid === 'host'
    const row = asHost ? (isHost(req, p) ? p.guests[0] : null) : guestFrom(req, p)
    if (!row || row.gid !== gid) throw new Halt(403, 'not_yours')
    const g = cleanGuest(b, p, { host: asHost, fixedName: asHost ? p.name : p.open ? '' : row.name })
    for (const k of ['sp', 'v', 'nd', 'any', 'bring', 'arrive', 'pk']) delete row[k]
    Object.assign(row, g, { at })
  }, (p) => p.guests.some((x) => x.gid === gid && x.at === at))
  return json(200, view(party, asHost ? { host: true } : { me: party.guests.find((x) => x.gid === gid) }))
}

async function rsvpRemove(req, id, gid, ctx) {
  const { party } = await change(ctx.store, id, ctx.now, (p) => {
    if (!isHost(req, p)) throw new Halt(403, 'not_host')
    if (gid === 'host') throw new Halt(400, 'host_row')
    p.guests = p.guests.filter((x) => x.gid !== gid)
  })
  return json(200, view(party, { host: true }))
}

export async function handleParty(req, { store, ip = '', now = new Date() }) {
  const ctx = { store, ip, now }
  try {
    const parts = new URL(req.url).pathname.replace(/\/+$/, '').split('/').slice(3) // after /api/party
    const [id, sub, gid] = parts
    const m = req.method
    if (parts.length === 0 && m === 'POST') return await create(req, ctx)
    if (parts.length === 1 && m === 'GET') return await read(req, id, ctx)
    if (parts.length === 1 && m === 'PATCH') return await edit(req, id, ctx)
    if (parts.length === 1 && m === 'DELETE') return await remove(req, id, ctx)
    if (parts.length === 2 && sub === 'rsvp' && m === 'POST') return await rsvpNew(req, id, ctx)
    if (parts.length === 3 && sub === 'rsvp' && m === 'PUT') return await rsvpEdit(req, id, gid, ctx)
    if (parts.length === 3 && sub === 'rsvp' && m === 'DELETE') return await rsvpRemove(req, id, gid, ctx)
    return json(404, { error: 'not_found' })
  } catch (e) {
    if (e instanceof Halt) return json(e.status, { error: e.code })
    console.error('party api failed', e)
    return json(500, { error: 'server' })
  }
}

// Daily clean-up: parties past their delete day, and yesterday's rate counters
export async function sweep(store, now = new Date()) {
  let gone = 0
  for (const key of await store.list('party/')) {
    const rec = await store.get(key)
    if (rec && expired(rec.data, now)) { await store.del(key); gone += 1 }
  }
  const keep = `rl/${today(now)}/`
  for (const key of await store.list('rl/')) if (!key.startsWith(keep)) await store.del(key)
  return gone
}
