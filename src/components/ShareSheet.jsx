import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import ShareCard, { FORMATS } from './ShareCard.jsx'
import { cardBlob, canShareFiles, canCopyImage, shareImage, download, copyImage, copyText, sendWhatsApp, isPhone } from '../lib/share.js'

export default function ShareSheet({ kind, drink, plan, party, startFormat, note, title, text, url, fileName, onClose }) {
  const [format, setFormat] = useState(startFormat || 'post')
  const [scale, setScale] = useState(0.3)
  const [blob, setBlob] = useState(null)
  const [toast, setToast] = useState('')
  const box = useRef(null)
  const card = useRef(null)
  const closeRef = useRef(null)
  const cache = useRef({})
  const { w, h } = FORMATS[format]
  const files = canShareFiles()
  const name = `${fileName}-${format}.png`

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])

  // Fit the full-size card into the preview box
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setScale(Math.min(el.clientWidth / w, el.clientHeight / h))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w, h])

  // Make the image ahead of time, so the share button can open the share sheet straight away
  useEffect(() => {
    let live = true
    setBlob(cache.current[format] || null)
    if (cache.current[format]) return
    const t = setTimeout(async () => {
      try {
        const b = await cardBlob(card.current, w, h)
        if (live && b) { cache.current[format] = b; setBlob(b) }
      } catch {
        if (live) flash('Could not make the image. Try again.')
      }
    }, 350)
    return () => { live = false; clearTimeout(t) }
  }, [format])

  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2400)
  }

  async function onShareImage() {
    if (!blob) return
    try {
      await shareImage(blob, name, text)
    } catch (e) {
      if (e?.name !== 'AbortError') flash('Sharing didn’t work here. Download the image instead.')
    }
  }

  async function onCopyImage() {
    try {
      await copyImage(blob)
      flash('Image copied. Paste it in any chat.')
    } catch {
      flash('Your browser blocked it. Download the image instead.')
    }
  }

  async function onCopyLink() {
    flash((await copyText(url)) ? 'Link copied' : 'Could not copy. Long-press the link to copy it.')
  }

  return (
    <motion.div
      className="ss-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="ss"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ss-title"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0, transition: { duration: 0.15 } }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
      >
        <button ref={closeRef} className="close" onClick={onClose} aria-label="Close share">✕</button>

        <div className="ss-preview">
          <div className="ss-fit" ref={box}>
            <div className="ss-scaled" style={{ width: w * scale, height: h * scale }}>
              <div style={{ transform: `scale(${scale})`, transformOrigin: '0 0', width: w, height: h }}>
                <ShareCard ref={card} kind={kind} drink={drink} plan={plan} party={party} format={format} />
              </div>
            </div>
          </div>
        </div>

        <div className="ss-side">
          <h2 id="ss-title">Share {title}</h2>
          <div className="ss-formats" role="radiogroup" aria-label="Card size">
            {['post', 'story'].map((f) => (
              <button key={f} role="radio" aria-checked={format === f} className={format === f ? 'on' : ''} onClick={() => setFormat(f)}>
                {f === 'post' ? 'Chat & feed' : 'Insta story'}
                <small>{FORMATS[f].label}</small>
              </button>
            ))}
          </div>

          <div className="ss-actions">
            <button
              className="ss-btn wa"
              onClick={() => {
                const how = sendWhatsApp({ blob, name, text })
                if (how === 'copied-too') flash('Message copied too. If only the picture arrives, paste it as the caption.')
                if (how === 'opened-copied') flash('Message copied too. If WhatsApp doesn’t open, paste it in any chat.')
              }}
            >
              <WaIcon /> Send on WhatsApp
              {files && isPhone() && <small>{blob ? 'The card and the message together' : 'Making the card…'}</small>}
            </button>
            {files && (
              <button className="ss-btn img" onClick={onShareImage} disabled={!blob}>
                {blob ? 'Share the image' : 'Making the image…'}
                <small>WhatsApp, Instagram and more</small>
              </button>
            )}
            <button className="ss-btn" onClick={async () => flash((await copyText(text)) ? 'Message copied. Paste it in any chat.' : 'Could not copy the message.')}>Copy message</button>
            <button className="ss-btn" onClick={onCopyLink}>Copy link</button>
            {!files && canCopyImage() && (
              <button className="ss-btn" onClick={onCopyImage} disabled={!blob}>{blob ? 'Copy image' : 'Making the image…'}</button>
            )}
            <button className="ss-btn" onClick={() => blob && download(blob, name)} disabled={!blob}>
              {blob ? 'Download image' : 'Making the image…'}
            </button>
          </div>

          <p className="ss-note">
            {note ? note : files
              ? <>WhatsApp gets the card with the recipe and link as its caption. For Instagram, pick <b>Insta story</b>, tap <b>Share the image</b> and choose Instagram.</>
              : <>The WhatsApp message carries the recipe and a link that shows this card as its preview. For Instagram, pick <b>Insta story</b>, download it and post it from your phone.</>}
          </p>
          <p className="ss-url">{url.length > 90 ? url.slice(0, 87) + '…' : url}</p>
        </div>

        {toast && (
          <motion.div className="toast" role="status" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            {toast}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  )
}

export function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3Z" />
    </svg>
  )
}
