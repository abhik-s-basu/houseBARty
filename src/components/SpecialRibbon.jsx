import PourStage from './PourStage.jsx'
import { DRINKS } from '../data/drinks.js'
import { daysTo } from '../data/specials.js'

const byId = Object.fromEntries(DRINKS.map((d) => [d.id, d]))

// The seasonal ribbon above "Pick a counter": a gift ribbon across the whole menu, then the
// special's drinks in one row (a swipeable strip on phones).
export default function SpecialRibbon({ special, onOpen }) {
  const drinks = special.drinks.map((p) => ({ ...p, d: byId[p.id] })).filter((p) => p.d)
  const n = daysTo(special)
  return (
    <section className={`special sp-${special.id}`} aria-labelledby="special-title">
      <div className="sp-ribbon-wrap">
        <div className="sp-ribbon">
          <svg className="sp-bow" viewBox="0 0 64 44" aria-hidden="true">
            <path d="M30 22 L20 41 L26 38 L29 43 L33 23 Z" />
            <path d="M34 22 L44 41 L38 38 L35 43 L31 23 Z" />
            <path d="M32 20 C22 2, 3 3, 5 15 C7 27, 22 27, 32 20 Z" />
            <path d="M32 20 C42 2, 61 3, 59 15 C57 27, 42 27, 32 20 Z" />
            <rect x="26.5" y="14" width="11" height="12" rx="4" />
          </svg>
          <span className="sp-word" aria-hidden="true">{special.word}</span>
          <h2 id="special-title">{special.title}</h2>
          {n !== null && <span className="sp-days">{n === 0 ? 'Merry Christmas!' : `${n} day${n === 1 ? '' : 's'} to go`}</span>}
        </div>
      </div>
      <p className="sp-sub">{special.sub}</p>
      <ul className="sp-row">
        {drinks.map(({ id, note, d }) => (
          <li key={id}>
            <a
              className="sp-card"
              href={`/d/${id}/`}
              style={{ '--drink': d.color, '--drink2': d.color2 }}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
                e.preventDefault()
                onOpen(id)
              }}
            >
              <span className="sp-art"><PourStage drink={d} mode="static" /></span>
              <span className="sp-name">{d.name}</span>
              <span className="sp-note">{note}</span>
              <span className="sp-meta">
                <span>{d.time} min</span>
                <span className={`lvl lvl-${d.level.toLowerCase()}`}>{d.level}</span>
                {d.hot && <span>Hot</span>}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
