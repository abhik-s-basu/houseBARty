// Starts the site's own Vite dev server so brand templates can use the live
// components (PourStage), data, fonts and styles.css exactly as the site does.
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

export async function startVite(port = 5299) {
  const server = await createServer({
    configFile: false,
    root: ROOT,
    plugins: [react()],
    cacheDir: join(tmpdir(), 'hb-brand-vite-cache'),
    logLevel: 'error',
    appType: 'mpa',
    // only scan the brand templates, not the whole site
    optimizeDeps: { entries: ['brand/**/*.html'] },
    server: { port, strictPort: false, host: '127.0.0.1', hmr: false, watch: null },
  })
  await server.listen()
  const addr = server.httpServer.address()
  return { server, base: `http://127.0.0.1:${addr.port}` }
}

// `node brand/_build/vite.mjs` keeps the server running so you can open templates in a browser
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { base } = await startVite()
  console.log(`Brand templates at ${base}/brand/instagram/templates/  (Ctrl+C to stop)`)
}
