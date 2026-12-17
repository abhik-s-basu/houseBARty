// /api/party: create a party room, read it, edit it, RSVP. The logic is in ../lib/party-core.mjs.
import { handleParty } from '../lib/party-core.mjs'
import { blobStore } from '../lib/blob-store.mjs'

export default async (req, context) => handleParty(req, { store: blobStore(), ip: context.ip || '' })

export const config = { path: ['/api/party', '/api/party/*'] }
