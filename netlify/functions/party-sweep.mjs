// Runs once a day: deletes parties 30 days after their date (60 days after they were made,
// if they have no date) and clears old rate-limit counters.
import { sweep } from '../lib/party-core.mjs'
import { blobStore } from '../lib/blob-store.mjs'

export default async () => {
  const gone = await sweep(blobStore())
  console.log(`party sweep: deleted ${gone}`)
}

export const config = { schedule: '@daily' }
