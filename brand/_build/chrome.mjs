// Tiny Chrome DevTools Protocol driver: one headless Chrome, many screenshots, always closed.
// Uses the Chrome already on the machine (no Puppeteer or Playwright needed).
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)

export async function launch() {
  const exe = CANDIDATES.find((p) => existsSync(p))
  if (!exe) throw new Error('Chrome not found. Set CHROME_PATH to your chrome executable.')
  const profile = mkdtempSync(join(tmpdir(), 'hb-brand-chrome-'))
  const proc = spawn(exe, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    // --do-not-de-elevate stops Windows Chrome relaunching itself as a detached process
    '--disable-extensions', '--mute-audio', '--do-not-de-elevate', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: 'ignore' })

  // Chrome writes its port to DevToolsActivePort in the profile once it is listening
  const portFile = join(profile, 'DevToolsActivePort')
  let wsUrl
  for (const t0 = Date.now(); !wsUrl; await new Promise((r) => setTimeout(r, 100))) {
    if (existsSync(portFile)) {
      const [port, path] = readFileSync(portFile, 'utf8').split(/\r?\n/)
      if (port && path) wsUrl = `ws://127.0.0.1:${port}${path}`
    }
    if (!wsUrl && Date.now() - t0 > 20000) { proc.kill(); throw new Error('Chrome did not start in 20 s') }
  }

  const ws = new WebSocket(wsUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? reject(new Error(`${msg.error.message} ${msg.error.data || ''}`)) : resolve(msg.result)
    }
  }
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const n = ++id
    pending.set(n, { resolve, reject })
    ws.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) }))
  })

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const s = (m, p) => send(m, p, sessionId)
  await s('Page.enable')
  await s('Runtime.enable')

  const evaluate = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
    return r.result.value
  }

  // Load a page at CSS size w x h, rendered at `scale` device pixels per CSS pixel
  async function open(url, { w, h, scale = 1, transparent = false, reducedMotion = false }) {
    await s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: false })
    await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reducedMotion ? 'reduce' : 'no-preference' }] })
    await s('Emulation.setDefaultBackgroundColorOverride', transparent ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {})
    await s('Page.navigate', { url })
    const t0 = Date.now()
    while (!(await evaluate('window.__ready === true').catch(() => false))) {
      const err = await evaluate('window.__error || null').catch(() => null)
      if (err) throw new Error(`${url}: ${err}`)
      if (Date.now() - t0 > 30000) throw new Error(`Timed out waiting for ${url}`)
      await new Promise((r) => setTimeout(r, 100))
    }
  }

  async function resize({ w, h, scale = 1 }) {
    await s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: false })
    await evaluate('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))')
  }

  async function shot(path, { w, h }) {
    const { data } = await s('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 }, captureBeyondViewport: false })
    writeFileSync(path, Buffer.from(data, 'base64'))
  }

  async function close() {
    const gone = new Promise((r) => { ws.onclose = r; setTimeout(r, 8000) })
    try { send('Browser.close').catch(() => {}) } catch { /* already gone */ }
    await gone
    await new Promise((r) => { if (proc.exitCode !== null) return r(); proc.once('exit', r); setTimeout(r, 5000) })
    if (proc.exitCode === null) proc.kill()
    await new Promise((r) => setTimeout(r, 800))
    try { rmSync(profile, { recursive: true, force: true }) } catch { /* Windows may hold a lock briefly */ }
  }

  return { open, resize, shot, evaluate, close }
}
