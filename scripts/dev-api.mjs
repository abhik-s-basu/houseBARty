// Local stand-in for the Netlify function: `npm run dev` answers /api/party itself, with the
// same code (netlify/lib/party-core.mjs) and a store kept in a file in the system temp folder.
// Nothing here runs on the live site.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { handleParty } from '../netlify/lib/party-core.mjs'

export function fileStore(file = join(tmpdir(), 'housebarty-dev-parties.json')) {
  let db = {}
  try { if (existsSync(file)) db = JSON.parse(readFileSync(file, 'utf8')) } catch { db = {} }
  const save = () => { try { writeFileSync(file, JSON.stringify(db)) } catch { /* memory only */ } }
  return {
    async get(key) {
      const r = db[key]
      return r ? { data: structuredClone(r.data), etag: String(r.etag) } : null
    },
    async set(key, data, cond = {}) {
      const cur = db[key]
      if (cond.isNew && cur) return false
      if (cond.etag && (!cur || String(cur.etag) !== cond.etag)) return false
      db[key] = { data: structuredClone(data), etag: (cur?.etag || 0) + 1 }
      save()
      return true
    },
    async del(key) { delete db[key]; save() },
    async list(prefix) { return Object.keys(db).filter((k) => k.startsWith(prefix)) },
  }
}

export default function devApi() {
  return {
    name: 'housebarty-dev-api',
    apply: 'serve',
    configureServer(server) {
      const store = fileStore()
      server.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith('/api/party')) return next()
        const chunks = []
        for await (const c of req) chunks.push(c)
        const body = Buffer.concat(chunks)
        const request = new Request(`http://${req.headers.host}${req.url}`, {
          method: req.method,
          headers: Object.fromEntries(Object.entries(req.headers).filter(([, v]) => typeof v === 'string')),
          body: ['GET', 'HEAD'].includes(req.method) || !body.length ? undefined : body,
        })
        const out = await handleParty(request, { store, ip: req.socket.remoteAddress || '' })
        res.statusCode = out.status
        out.headers.forEach((v, k) => res.setHeader(k, v))
        res.end(await out.text())
      })
    },
  }
}
