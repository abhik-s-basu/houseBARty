import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

// The repo root (brand/_build/../..)
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
