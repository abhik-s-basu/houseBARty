// "Feedback" in the header: a short form that goes to Netlify Forms (form "feedback", declared as a
// hidden form in index.html so Netlify finds it at deploy). Netlify emails each submission to the
// address set under Forms > Submission notifications (founders@housebarty.com).
// If the post fails (offline, or local dev where there is no Netlify), it offers an email instead.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

export const FEEDBACK_EMAIL = 'founders@housebarty.com'

const KINDS = [
  ['idea', 'An idea'],
  ['bug', 'Something’s broken'],
  ['drink', 'Add a drink'],
  ['love', 'Just saying hi'],
]
const MAX = 2000

const mailto = (kind, message) =>
  `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(`houseBARty feedback: ${KINDS.find((k) => k[0] === kind)?.[1] || 'Feedback'}`)}&body=${encodeURIComponent(`${message}\n\nPage: ${location.href}`)}`

export function FeedbackButton({ className = '' }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className={`fb-btn ${className}`} onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Send us feedback">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M8.5 8.5h7M8.5 11.5h4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <span className="fb-label">Feedback</span>
      </button>
      <AnimatePresence>{open && <FeedbackDialog onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}

function FeedbackDialog({ onClose }) {
  const [kind, setKind] = useState('idea')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [bot, setBot] = useState('')
  const [state, setState] = useState('form') // form | sending | sent | failed
  const box = useRef(null)

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    box.current?.querySelector('textarea')?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const send = async (e) => {
    e.preventDefault()
    if (!message.trim() || state === 'sending') return
    setState('sending')
    const body = new URLSearchParams({
      'form-name': 'feedback',
      // Netlify uses `subject` as the notification email's subject line, and `email` as its Reply-To
      subject: `houseBARty feedback: ${KINDS.find((k) => k[0] === kind)[1]}`,
      kind, message: message.trim().slice(0, MAX), email: email.trim(),
      page: location.href, 'bot-field': bot,
    })
    try {
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      setState(res.ok ? 'sent' : 'failed')
    } catch {
      setState('failed')
    }
  }

  return (
    <motion.div className="gate fb-gate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        ref={box}
        className="gate-card fb-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fb-title"
        initial={{ scale: 0.9, rotate: -2 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
      >
        <button className="fb-x" onClick={onClose} aria-label="Close">×</button>
        {state === 'sent' ? (
          <>
            <p className="gate-hi">शुक्रिया!</p>
            <h2 id="fb-title">Got it, thank you.</h2>
            <p>It’s gone straight to the founders. {email.trim() ? 'We’ll write back if there’s anything to say.' : 'Every message gets read.'}</p>
            <div className="gate-btns"><button className="big-btn" onClick={onClose} autoFocus>Back to the drinks</button></div>
          </>
        ) : (
          <form name="feedback" onSubmit={send}>
            <p className="gate-hi">बोलो!</p>
            <h2 id="fb-title">Tell us anything</h2>
            <p className="fb-sub">Ideas, bugs, a drink we should add, or a love note. It goes straight to the founders.</p>
            <div className="fb-kinds" role="radiogroup" aria-label="What’s it about?">
              {KINDS.map(([id, text]) => (
                <button key={id} type="button" role="radio" aria-checked={kind === id} className={`fchip ${kind === id ? 'on' : ''}`} onClick={() => setKind(id)}>{text}</button>
              ))}
            </div>
            <label className="fb-field">
              <span>Your feedback</span>
              <textarea name="message" rows={5} maxLength={MAX} required value={message} onChange={(e) => setMessage(e.target.value)}
                placeholder={kind === 'bug' ? 'What happened, and on which page?' : kind === 'drink' ? 'Which drink? A link or the recipe helps.' : 'Say it like you’d say it to a friend.'} />
            </label>
            <label className="fb-field">
              <span>Email <small>optional, only if you want a reply</small></span>
              <input name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            {/* Honeypot: people never see it, spam bots fill it in and Netlify drops the post */}
            <label className="sr" aria-hidden="true">Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" value={bot} onChange={(e) => setBot(e.target.value)} /></label>
            {state === 'failed' && (
              <p className="fb-error" role="alert">
                That didn’t send. <a href={mailto(kind, message)}>Email it to {FEEDBACK_EMAIL}</a> instead, it’s already written for you.
              </p>
            )}
            <div className="gate-btns">
              <button className="big-btn" type="submit" disabled={!message.trim() || state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send feedback'}</button>
              <button className="ghost-btn" type="button" onClick={onClose}>Cancel</button>
            </div>
            <p className="gate-legal">Or write to <a href={`mailto:${FEEDBACK_EMAIL}`}>{FEEDBACK_EMAIL}</a></p>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}
