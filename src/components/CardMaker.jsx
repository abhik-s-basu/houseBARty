import { useEffect, useRef } from 'react'
import ShareCard, { FORMATS } from './ShareCard.jsx'
import { cardBlob } from '../lib/share.js'

// Draws a share card off screen and hands back the image, so a one-tap WhatsApp
// button can send it straight away (phones only allow sharing right after a tap).
export default function CardMaker({ kind, drink, plan, format = 'post', onBlob, delay = 500 }) {
  const ref = useRef(null)
  const { w, h } = FORMATS[format]
  useEffect(() => {
    let live = true
    const t = setTimeout(async () => {
      try {
        const b = await cardBlob(ref.current, w, h)
        if (live && b) onBlob(b)
      } catch { /* the button falls back to a text message */ }
    }, delay)
    return () => { live = false; clearTimeout(t) }
  }, [])
  return (
    <div aria-hidden="true" style={{ position: 'fixed', left: -20000, top: 0, pointerEvents: 'none' }}>
      <ShareCard ref={ref} kind={kind} drink={drink} plan={plan} format={format} />
    </div>
  )
}
