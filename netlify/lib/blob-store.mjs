// Netlify Blobs behind the small store interface party-core.mjs expects.
// "strong" consistency: a read straight after a write sees that write.
import { getStore } from '@netlify/blobs'

export function blobStore() {
  const s = getStore({ name: 'parties', consistency: 'strong' })
  return {
    async get(key) {
      const r = await s.getWithMetadata(key, { type: 'json' })
      return r ? { data: r.data, etag: r.etag } : null
    },
    // onlyIfMatch / onlyIfNew make the write fail (modified: false) when someone else got there first
    async set(key, data, cond = {}) {
      const opts = cond.etag ? { onlyIfMatch: cond.etag } : cond.isNew ? { onlyIfNew: true } : undefined
      const r = await s.setJSON(key, data, opts)
      return r?.modified !== false
    },
    del: (key) => s.delete(key),
    async list(prefix) {
      const { blobs } = await s.list({ prefix })
      return blobs.map((b) => b.key)
    },
  }
}
