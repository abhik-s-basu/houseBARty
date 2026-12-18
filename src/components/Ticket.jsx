import { useRef } from 'react'
import { motion } from 'motion/react'
import ThemeDeco, { nyYear } from './ThemeDeco.jsx'
import { themeOf, inviteSticker } from '../data/inviteThemes.js'
import { roomName } from '../data/roomWords.js'
import { partyTitle, whereText, fmtDate, fmtTime } from '../lib/partyRules.js'

// A small stable number from a string, for the ticket number and the barcode
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7)

function Barcode({ seed }) {
  let h = hash(seed)
  const bars = []
  let x = 0
  while (x < 196) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0
    const w = 1 + (h % 4)
    const gap = 1 + ((h >>> 3) % 3)
    bars.push(<rect key={x} x={x} y="0" width={w} height="44" />)
    x += w + gap
  }
  return <svg className="tk-code" viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true">{bars}</svg>
}

// The guest's ticket once they've said yes (or maybe): their name, the party, the facts, a stamp
// that thumps down, a foil shine and a little tilt under the finger or mouse.
export default function Ticket({ p, me, status }) {
  const ref = useRef(null)
  const theme = themeOf(p)
  const room = roomName(p.id)
  const no = String(hash(`${p.id}/${me?.gid || me?.name || ''}`) % 1000).padStart(3, '0')
  const admit = 1 + (me?.plus || 0)
  const facts = [
    ['Date', fmtDate(p.date) || 'To be announced'],
    ['Time', fmtTime(p.time) || 'Soon'],
    ['Where', whereText(p) || (p.map ? 'On the map' : 'Ask the host')],
    p.booze === 'byob' ? ['Drinks', 'BYOB, bring a bottle'] : ['Host', p.name],
  ]
  const tilt = (e) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`)
    ref.current.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`)
  }
  const level = () => { ref.current?.style.setProperty('--rx', '0deg'); ref.current?.style.setProperty('--ry', '0deg') }
  return (
    <motion.div
      className="tk-wrap"
      initial={{ y: 60, rotate: -5, opacity: 0, scale: 0.9 }}
      animate={{ y: 0, rotate: 0, opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 170, damping: 15 }}
    >
      <div ref={ref} className={`tk th-${theme} tk-${status}`} onPointerMove={tilt} onPointerLeave={level} role="group" aria-label={`Your ticket to ${partyTitle(p)}`}>
        <div className="tk-main">
          <ThemeDeco theme={theme} year={theme === 'newyear' ? nyYear(p.date) : null} />
          <div className="tk-top">
            <span className="tk-word">house<b>BAR</b>ty</span>
            <span className="tk-admit">Admit {admit}</span>
          </div>
          <span className={`sticker tk-sticker${/^[a-z]/i.test(inviteSticker(p)) ? ' latin' : ''}`}>{inviteSticker(p)}</span>
          <p className="tk-pre">{status === 'in' ? 'On the guest list' : 'Pencilled in'}</p>
          <p className="tk-name">{me?.name}</p>
          <p className="tk-party">{partyTitle(p)}</p>
          <dl className="tk-facts">
            {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <motion.span
            className="tk-stamp"
            initial={{ scale: 2.8, opacity: 0, rotate: -40 }}
            animate={{ scale: 1, opacity: 1, rotate: -14 }}
            transition={{ delay: 0.6, type: 'spring', stiffness: 420, damping: 13 }}
            aria-hidden="true"
          >
            <b>{status === 'in' ? 'पक्का!' : 'शायद?'}</b>
            <small>{status === 'in' ? 'Confirmed' : 'Maybe'}</small>
          </motion.span>
          <span className="tk-foil" aria-hidden="true" />
        </div>
        <div className="tk-stub">
          <span className="tk-no"><small>Ticket</small>No. {no}</span>
          <Barcode seed={`${p.id}${no}`} />
          {room && <span className="tk-room">Room · <i>{room.hindi}</i></span>}
        </div>
      </div>
    </motion.div>
  )
}
