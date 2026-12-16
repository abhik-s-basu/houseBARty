import { motion, useReducedMotion } from 'motion/react'
import { FLAVOR_AXES } from '../data/drinks.js'

const INK = '#2A0A3B'
const C = 130
const R = 92

const point = (i, v) => {
  const a = (Math.PI * 2 * i) / FLAVOR_AXES.length - Math.PI / 2
  return [C + Math.cos(a) * R * (v / 5), C + Math.sin(a) * R * (v / 5)]
}

export default function FlavourRadar({ drink }) {
  const reduce = useReducedMotion()
  const pts = FLAVOR_AXES.map((ax, i) => point(i, Math.max(drink.flavor[ax.key], 0.4)))
  const d = `M${pts.map((p) => p.join(' ')).join(' L')} Z`
  const zero = `M${FLAVOR_AXES.map((_, i) => point(i, 0.4).join(' ')).join(' L')} Z`

  return (
    <div className="radar">
      <svg viewBox="0 0 260 260" role="img" aria-label={`Flavour profile: ${FLAVOR_AXES.map((a) => `${a.label} ${drink.flavor[a.key]} of 5`).join(', ')}`}>
        {[1, 2, 3, 4, 5].map((lvl) => (
          <path
            key={lvl}
            d={`M${FLAVOR_AXES.map((_, i) => point(i, lvl).join(' ')).join(' L')} Z`}
            fill={lvl === 5 ? '#ffffff' : 'none'}
            stroke={INK}
            strokeOpacity={lvl === 5 ? 0.9 : 0.15}
            strokeWidth={lvl === 5 ? 2.5 : 1.5}
          />
        ))}
        {FLAVOR_AXES.map((ax, i) => {
          const [x, y] = point(i, 5)
          return <line key={ax.key} x1={C} y1={C} x2={x} y2={y} stroke={INK} strokeOpacity="0.15" strokeWidth="1.5" />
        })}
        <motion.path
          key={drink.id}
          d={d}
          fill={drink.color}
          fillOpacity="0.55"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
          initial={reduce ? false : { d: zero }}
          animate={{ d }}
          transition={{ type: 'spring', stiffness: 90, damping: 12, delay: 0.15 }}
        />
        {FLAVOR_AXES.map((ax, i) => {
          const [x, y] = point(i, Math.max(drink.flavor[ax.key], 0.4))
          return (
            <motion.circle
              key={drink.id + ax.key}
              cx={x} cy={y} r="7"
              fill={ax.color} stroke={INK} strokeWidth="2.5"
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 + i * 0.07, type: 'spring', stiffness: 400 }}
            />
          )
        })}
      </svg>
      <ul className="radar-legend">
        {FLAVOR_AXES.map((ax) => (
          <li key={ax.key}>
            <span className="dot" style={{ background: ax.color }} />
            <span className="ax">{ax.label}</span>
            <span className="meter" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <i key={n} className={n <= drink.flavor[ax.key] ? 'on' : ''} style={n <= drink.flavor[ax.key] ? { background: ax.color } : undefined} />
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
