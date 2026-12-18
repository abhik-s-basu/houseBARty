import confetti from 'canvas-confetti'
import { INVITE_THEMES } from '../data/inviteThemes.js'

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// Confetti in the invite design's colours: one burst, then (when `big`) two side cannons, plus
// slow snow on a Christmas invite. Stars for New Year's Eve and disco.
export function celebrate(theme = 'house', { big = true } = {}) {
  if (calm()) return
  const t = INVITE_THEMES[theme] || INVITE_THEMES.house
  const base = { colors: t.confetti, shapes: t.stars ? ['star', 'circle'] : ['square', 'circle'], zIndex: 1000 }
  confetti({ ...base, particleCount: big ? 150 : 70, spread: 95, startVelocity: 46, scalar: 1.1, origin: { x: 0.5, y: 0.38 } })
  if (!big) return
  const end = Date.now() + 1500
  ;(function cannons() {
    confetti({ ...base, particleCount: 4, angle: 60, spread: 58, startVelocity: 62, origin: { x: 0, y: 0.78 } })
    confetti({ ...base, particleCount: 4, angle: 120, spread: 58, startVelocity: 62, origin: { x: 1, y: 0.78 } })
    if (Date.now() < end) requestAnimationFrame(cannons)
  })()
  if (t.snow) {
    const stop = Date.now() + 4500
    let n = 0
    ;(function snow() {
      if (n++ % 3 === 0) {
        confetti({
          particleCount: 1, startVelocity: 0, ticks: 320, gravity: 0.35, drift: Math.random() - 0.5,
          scalar: 0.6 + Math.random() * 0.7, colors: ['#FFFFFF'], shapes: ['circle'], zIndex: 1000,
          origin: { x: Math.random(), y: -0.05 },
        })
      }
      if (Date.now() < stop) requestAnimationFrame(snow)
    })()
  }
}
