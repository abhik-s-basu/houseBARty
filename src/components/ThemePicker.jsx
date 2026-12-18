import { useLayoutEffect, useRef, useState } from 'react'
import ShareCard from './ShareCard.jsx'
import { INVITE_THEMES, inSeason } from '../data/inviteThemes.js'

const SEASON = Object.keys(INVITE_THEMES).filter((id) => INVITE_THEMES[id].group === 'season')
const ANY = Object.keys(INVITE_THEMES).filter((id) => INVITE_THEMES[id].group !== 'season')

// The invite card designs, each a live thumbnail of this party's own card in that design
export default function ThemePicker({ party, value, onChange }) {
  // Fit the full-size card (1080 px wide) into the thumbnail's width
  const box = useRef(null)
  const [scale, setScale] = useState(0.15)
  useLayoutEffect(() => {
    const el = box.current?.querySelector('.tp-thumb')
    if (!el) return
    const fit = () => el.clientWidth && setScale(el.clientWidth / 1080)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const groups = inSeason() ? [['This season', SEASON], ['Any time', ANY]] : [['Any time', ANY], ['Festive', SEASON]]
  return (
    <div className="tp" ref={box}>
      {groups.map(([label, ids]) => (
        <div key={label} className="tp-group" role="radiogroup" aria-label={label}>
          <span className="tp-label">{label}</span>
          <div className="tp-row">
            {ids.map((id) => (
              <button key={id} type="button" role="radio" aria-checked={value === id} className={`tp-tile${value === id ? ' on' : ''}`} onClick={() => onChange(id)}>
                <span className="tp-thumb" aria-hidden="true">
                  <span style={{ transform: `scale(${scale})` }}>
                    <ShareCard kind="invite" party={{ ...party, theme: id }} format="post" />
                  </span>
                </span>
                <b>{INVITE_THEMES[id].label}</b>
                <small>{INVITE_THEMES[id].note}</small>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
