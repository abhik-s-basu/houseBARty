import { useId, useMemo } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { INGREDIENTS } from '../data/ingredients.js'

const INK = '#2A0A3B'

// Glass geometry in a 400 x 440 box, centred on x = 200
const GLASSES = {
  highball: {
    body: 'M140 96 L260 96 L252 384 Q251 396 238 396 L162 396 Q149 396 148 384 Z',
    bottom: 378, top: 118, xL: 152, xR: 248, rimY: 96, rimL: 140, rimR: 260,
  },
  rocks: {
    body: 'M124 220 L276 220 L269 384 Q268 396 255 396 L145 396 Q132 396 131 384 Z',
    bottom: 376, top: 238, xL: 138, xR: 262, rimY: 220, rimL: 124, rimR: 276,
  },
  coupe: {
    body: 'M106 176 L294 176 Q290 262 200 270 Q110 262 106 176 Z',
    bottom: 270, top: 190, xL: 140, xR: 260, rimY: 176, rimL: 106, rimR: 294,
  },
  jar: {
    body: 'M128 140 L272 140 L272 372 Q272 396 248 396 L152 396 Q128 396 128 372 Z',
    bottom: 384, top: 158, xL: 138, xR: 262, rimY: 116, rimL: 124, rimR: 276,
  },
  // glass mug with a handle (mules, hot drinks)
  mug: {
    body: 'M128 168 L258 168 L254 382 Q253 396 239 396 L147 396 Q133 396 132 382 Z',
    bottom: 382, top: 186, xL: 140, xR: 248, rimY: 168, rimL: 128, rimR: 258, cx: 193,
  },
  // big balloon wine glass (G&Ts)
  wine: {
    body: 'M134 112 L266 112 Q300 196 274 254 Q250 300 200 302 Q150 300 126 254 Q100 196 134 112 Z',
    bottom: 300, top: 130, xL: 122, xR: 278, rimY: 112, rimL: 134, rimR: 266,
  },
}

const mlOf = (drink, id) => {
  const row = drink.ingredients.find((r) => r[0] === id)
  return row && row[2] === 'ml' ? row[1] : 0
}

const iceFor = (drink) => {
  const row = drink.ingredients.find((r) => r[0] === 'ice')
  if (!row) return { n: 0, size: 0 }
  if (String(row[2]).includes('big')) return { n: 1, size: 58 }
  if (String(row[2]).includes('cup')) return { n: 9, size: 20 }
  return { n: Math.min(row[1], 6), size: 32 }
}

// What is in the glass after step `upto` has finished
export function glassState(drink, upto) {
  const pourSteps = drink.steps.filter((s) => ['pour', 'top', 'strain'].includes(s.a))
  const total = pourSteps.reduce((sum, s) => sum + (s.ing || []).reduce((a, id) => a + mlOf(drink, id), 0), 0) || 1
  let layers = []
  const st = { ice: false, muddle: [], rim: false, garnish: false, chilled: false, fizz: false }
  const collapse = () => {
    const sum = layers.reduce((a, l) => a + l.ml, 0)
    if (sum) layers = [{ ml: sum, mix: true }]
  }
  for (let i = 0; i <= upto && i < drink.steps.length; i++) {
    const s = drink.steps[i]
    if (s.a === 'pour' || s.a === 'top') {
      s.ing.forEach((id) => layers.push({ ml: mlOf(drink, id) || 8, color: INGREDIENTS[id].color }))
      if (s.a === 'top') st.fizz = true
    }
    if (s.a === 'strain') layers.push({ ml: s.ing.reduce((a, id) => a + mlOf(drink, id), 0), mix: true })
    if (s.a === 'stir') collapse()
    if (s.a === 'ice') st.ice = true
    if (s.a === 'muddle') st.muddle = s.ing.map((id) => INGREDIENTS[id].color)
    if (s.a === 'rim') st.rim = true
    if (s.a === 'chill') st.chilled = true
    if (s.a === 'garnish') { st.garnish = true; collapse() }
  }
  return { ...st, layers, total }
}

// deterministic scatter
const rand = (seed) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

export default function PourStage({ drink, step = -1, mode = 'play', className = '', label }) {
  const reduce = useReducedMotion()
  const uid = useId().replace(/:/g, '')
  const g = GLASSES[drink.glass]
  const isStatic = mode === 'static'
  const upto = isStatic ? drink.steps.length - 1 : step
  const state = useMemo(() => glassState(drink, upto), [drink, upto])
  const current = !isStatic && step >= 0 ? drink.steps[step] : null
  const animate = !reduce && !isStatic

  // stack liquid layers from the bottom
  const span = g.bottom - g.top
  let cursor = g.bottom
  const rects = state.layers.map((l) => {
    const h = (l.ml / state.total) * span
    cursor -= h
    return { ...l, y: cursor, h }
  })
  const surface = rects.length ? cursor : g.bottom
  const ice = iceFor(drink)
  const iceBoxes = useMemo(() => {
    if (!ice.n || drink.glass === 'coupe') return []
    const out = []
    const perRow = Math.max(1, Math.floor((g.xR - g.xL) / (ice.size + 6)))
    for (let i = 0; i < ice.n; i++) {
      const row = Math.floor(i / perRow)
      const col = i % perRow
      const rowCount = Math.min(perRow, ice.n - row * perRow)
      const startX = (g.cx || 200) - (rowCount * (ice.size + 6)) / 2
      out.push({
        x: startX + col * (ice.size + 6) + rand(i + 3) * 4,
        y: g.bottom - (row + 1) * (ice.size + 4) - 6 - rand(i) * 6,
        r: (rand(i + 7) - 0.5) * 24,
      })
    }
    return out
  }, [drink.id])

  const liquidT = animate ? { duration: 1.1, delay: current && ['pour', 'top', 'strain'].includes(current.a) ? 0.7 : 0.1, ease: [0.3, 0.7, 0.2, 1] } : { duration: 0 }

  return (
    <svg
      className={`stage ${className}`}
      viewBox={isStatic ? `60 ${g.rimY - 70} 280 ${424 - (g.rimY - 70)}` : '0 0 400 440'}
      role="img"
      aria-label={label || `${drink.name} in a ${drink.glass} glass`}
    >
      <defs>
        <clipPath id={`clip-${uid}`}>
          <path d={g.body} />
        </clipPath>
        <linearGradient id={`mix-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={drink.color} />
          <stop offset="1" stopColor={drink.color2} />
        </linearGradient>
      </defs>

      {/* shadow */}
      <ellipse cx="200" cy="404" rx="96" ry="10" fill={INK} opacity="0.12" />

      {/* coupe stem and foot */}
      {drink.glass === 'coupe' && (
        <g>
          <path d="M194 268 L206 268 L204 388 L196 388 Z" fill="#ffffff" fillOpacity="0.6" stroke={INK} strokeWidth="3" />
          <ellipse cx="200" cy="392" rx="58" ry="9" fill="#ffffff" fillOpacity="0.7" stroke={INK} strokeWidth="3" />
        </g>
      )}

      {drink.glass === 'wine' && (
        <g>
          <path d="M195 300 L205 300 L204 388 L196 388 Z" fill="#ffffff" fillOpacity="0.6" stroke={INK} strokeWidth="3" />
          <ellipse cx="200" cy="392" rx="62" ry="9" fill="#ffffff" fillOpacity="0.7" stroke={INK} strokeWidth="3" />
        </g>
      )}
      {drink.glass === 'mug' && (
        <path d="M256 206 C 312 206, 312 334, 254 334" fill="none" stroke={INK} strokeWidth="18" strokeLinecap="round" />
      )}
      {drink.glass === 'mug' && (
        <path d="M256 206 C 312 206, 312 334, 254 334" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="9" strokeLinecap="round" />
      )}

      {/* liquid + ice + muddled bits, clipped to the glass */}
      <g clipPath={`url(#clip-${uid})`}>
        <rect x="80" y="80" width="240" height="340" fill="#ffffff" fillOpacity="0.35" />
        <AnimatePresence initial={false}>
          {rects.map((r, i) => (
            <motion.rect
              key={i}
              x="80"
              width="240"
              fill={r.mix ? `url(#mix-${uid})` : r.color}
              initial={{ y: g.bottom, height: 0 }}
              animate={{ y: r.y, height: r.h + 1 }}
              exit={{ height: 0, y: g.bottom, transition: { duration: 0.3 } }}
              transition={liquidT}
            />
          ))}
        </AnimatePresence>
        {rects.length > 0 && (
          <motion.rect
            x="80" width="240" height="5" fill="#ffffff" opacity="0.45"
            initial={false}
            animate={{ y: surface }}
            transition={liquidT}
          />
        )}

        {/* muddled leaves and bits */}
        {state.muddle.map((c, i) =>
          [0, 1, 2].map((k) => (
            <motion.ellipse
              key={`${i}-${k}`}
              cx={168 + i * 22 + k * 9}
              cy={g.bottom - 10 - k * 6}
              rx="10" ry="5"
              fill={c}
              stroke={INK} strokeWidth="1.5"
              initial={animate ? { scale: 0, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 1, rotate: (i * 40 + k * 70) % 180 }}
              transition={{ delay: 0.4 + k * 0.1 }}
            />
          )),
        )}

        {/* ice */}
        {state.ice && iceBoxes.map((b, i) => (
          <motion.rect
            key={i}
            x={b.x} width={ice.size} height={ice.size} rx={ice.size / 5}
            fill="#ffffff" fillOpacity="0.55" stroke="#ffffff" strokeWidth="2"
            initial={animate && current?.a === 'ice' ? { y: -80, rotate: 0 } : false}
            animate={{ y: b.y, rotate: b.r }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            transition={animate ? { type: 'spring', stiffness: 160, damping: 13, delay: i * 0.12 } : { duration: 0 }}
          />
        ))}

        {/* bubbles */}
        {state.fizz && animate && [...Array(9)].map((_, i) => {
          const x = g.xL + 10 + rand(i + 11) * (g.xR - g.xL - 20)
          return (
            <motion.circle
              key={i}
              cx={x} r={2 + rand(i) * 2.5}
              fill="#ffffff" fillOpacity="0.85"
              initial={{ cy: g.bottom - 4, opacity: 0 }}
              animate={{ cy: [g.bottom - 4, surface + 4], opacity: [0, 1, 0] }}
              transition={{ duration: 1.6 + rand(i + 2), repeat: Infinity, delay: rand(i + 5) * 1.5, ease: 'easeIn' }}
            />
          )
        })}

        {/* frost */}
        {state.chilled && (
          <motion.rect x="80" y="80" width="240" height="340" fill="#ffffff"
            initial={animate ? { opacity: 0 } : false} animate={{ opacity: 0.3 }} />
        )}

        {/* thick glass base */}
        <rect x="80" y={g.bottom} width="240" height="40" fill="#ffffff" fillOpacity="0.55" />
      </g>

      {/* glass outline + shine */}
      <path d={g.body} fill="none" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      {drink.glass === 'jar' && (
        <rect x="124" y="116" width="152" height="26" rx="8" fill="#ffffff" fillOpacity="0.7" stroke={INK} strokeWidth="3.5" />
      )}
      <path
        d={`M${g.rimL + 18} ${g.rimY + 26} L${g.rimL + 22} ${g.bottom - 30}`}
        stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.75"
      />

      {/* rim */}
      {state.rim && drink.rim && [...Array(18)].map((_, i) => (
        <motion.circle
          key={i}
          cx={g.rimL + 4 + (i / 17) * (g.rimR - g.rimL - 8)}
          cy={g.rimY + 1 + rand(i) * 6}
          r={3 + rand(i + 1) * 2.5}
          fill={drink.rim} stroke={INK} strokeWidth="1"
          initial={animate && current?.a === 'rim' ? { scale: 0 } : false}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 + i * 0.04, type: 'spring', stiffness: 400 }}
        />
      ))}

      {/* steam */}
      {drink.hot && rects.length > 0 && [0, 1, 2].map((i) => {
        const x = 170 + i * 26
        const d = `M${x} ${g.rimY - 8} q -12 -14 0 -28 q 12 -14 0 -28`
        return animate ? (
          <motion.path key={i} d={d} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: [0, 0.45, 0], y: [10, -14, -30] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.6, ease: 'easeOut' }} />
        ) : (
          <path key={i} d={d} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" opacity={0.3} transform={`translate(0 ${i === 1 ? -8 : 0})`} />
        )
      })}

      {/* garnish */}
      {state.garnish && drink.garnish.map((type, i) => (
        <Garnish key={type} type={type} g={g} slot={i} animate={animate && current?.a === 'garnish'} surface={surface} />
      ))}

      {/* the action for the current step */}
      <AnimatePresence mode="wait">
        {animate && current && (
          <Action key={step} step={current} drink={drink} g={g} surface={surface} uid={uid} />
        )}
      </AnimatePresence>
    </svg>
  )
}

function Action({ step, drink, g, surface }) {
  const first = step.ing?.[0]
  const color = first ? INGREDIENTS[first].color : drink.color
  switch (step.a) {
    case 'pour':
    case 'top':
      return <Pourer kind={step.a === 'top' ? 'can' : 'bottle'} color={color} surface={surface} />
    case 'strain':
      return <Pourer kind="shaker" color={drink.color} surface={surface} />
    case 'shake':
      return <Shaker color={drink.color} />
    case 'blend':
      return <Blender color={drink.color} />
    case 'muddle':
      return <Muddler g={g} />
    case 'stir':
      return <Spoon g={g} />
    case 'chill':
      return <Snow g={g} />
    case 'rim':
      return <Sparkle g={g} />
    default:
      return null
  }
}

const exitFade = { opacity: 0, transition: { duration: 0.25 } }

function Pourer({ kind, color, surface }) {
  const mouth = { x: 214, y: 70 }
  return (
    <motion.g initial={{ opacity: 1 }} exit={exitFade}>
      <motion.rect
        x={mouth.x - 3.5} y={mouth.y} width="7" rx="3.5"
        height={Math.max(0, surface - mouth.y)}
        fill={color} stroke={INK} strokeWidth="1.5" strokeOpacity="0.35"
        style={{ transformBox: 'fill-box', transformOrigin: 'top' }}
        initial={{ scaleY: 0, opacity: 1 }}
        animate={{ scaleY: [0, 1, 1, 1], opacity: [1, 1, 1, 0] }}
        transition={{ duration: 2.1, delay: 0.45, times: [0, 0.2, 0.85, 1] }}
      />
      <motion.g
        initial={{ x: 90, y: -90, rotate: 0, opacity: 0 }}
        animate={{ x: 0, y: 0, rotate: kind === 'shaker' ? 62 : 52, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        style={{ originX: `${mouth.x}px`, originY: `${mouth.y}px`, transformBox: 'view-box' }}
      >
        {kind === 'bottle' && (
          <g transform={`translate(${mouth.x} ${mouth.y})`}>
            <rect x="-7" y="-34" width="14" height="34" rx="4" fill="#ffffff" stroke={INK} strokeWidth="3" />
            <rect x="-22" y="-120" width="44" height="90" rx="14" fill="#ffffff" stroke={INK} strokeWidth="3" />
            <rect x="-22" y="-96" width="44" height="40" fill={color} stroke={INK} strokeWidth="3" />
          </g>
        )}
        {kind === 'can' && (
          <g transform={`translate(${mouth.x} ${mouth.y})`}>
            <rect x="-6" y="-26" width="12" height="26" rx="3" fill="#ffffff" stroke={INK} strokeWidth="3" />
            <rect x="-24" y="-118" width="48" height="96" rx="12" fill="#47C6FF" stroke={INK} strokeWidth="3" />
            <circle cx="0" cy="-70" r="12" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
          </g>
        )}
        {kind === 'shaker' && (
          <g transform={`translate(${mouth.x} ${mouth.y})`}>
            <path d="M-14 0 L14 0 L22 -26 L-22 -26 Z" fill="#DCE3EA" stroke={INK} strokeWidth="3" />
            <path d="M-26 -26 L26 -26 L20 -120 L-20 -120 Z" fill="#C9D3DD" stroke={INK} strokeWidth="3" />
            <rect x="-26" y="-60" width="52" height="10" fill={color} stroke={INK} strokeWidth="2" />
          </g>
        )}
      </motion.g>
    </motion.g>
  )
}

function Shaker({ color }) {
  return (
    <motion.g
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={exitFade}
      transition={{ duration: 0.35 }}
    >
      <motion.g
        animate={{ y: [0, -26, 8, -26, 8, -26, 0], rotate: [0, -14, 10, -14, 10, -14, 0] }}
        transition={{ duration: 1.6, delay: 0.3, ease: 'easeInOut' }}
        style={{ originX: '60px', originY: '260px', transformBox: 'view-box' }}
      >
        <path d="M30 330 L90 330 L98 210 L22 210 Z" fill="#C9D3DD" stroke={INK} strokeWidth="3.5" />
        <rect x="22" y="262" width="76" height="16" fill={color} stroke={INK} strokeWidth="2.5" />
        <path d="M26 210 L94 210 L84 176 L36 176 Z" fill="#DCE3EA" stroke={INK} strokeWidth="3.5" />
        <rect x="48" y="158" width="24" height="20" rx="6" fill="#DCE3EA" stroke={INK} strokeWidth="3.5" />
        <path d="M34 228 L36 316" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      </motion.g>
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d={`M${108 + i * 4} ${200 + i * 24} q 10 6 0 14`}
          stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round"
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.4, repeat: 3, delay: 0.35 + i * 0.1 }}
        />
      ))}
    </motion.g>
  )
}

function Blender({ color }) {
  return (
    <motion.g initial={{ x: -60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={exitFade}>
      <motion.g
        animate={{ x: [0, -3, 3, -3, 3, -3, 3, 0] }}
        transition={{ duration: 1.4, delay: 0.3, repeat: 1 }}
      >
        <rect x="18" y="320" width="84" height="44" rx="10" fill="#FF3D8B" stroke={INK} strokeWidth="3.5" />
        <circle cx="60" cy="342" r="8" fill="#fff" stroke={INK} strokeWidth="3" />
        <path d="M26 320 L94 320 L100 190 L20 190 Z" fill="#ffffff" fillOpacity="0.7" stroke={INK} strokeWidth="3.5" />
        <motion.path
          d="M28 316 L92 316 L96 240 Q60 228 24 240 Z"
          fill={color}
          animate={{ d: ['M28 316 L92 316 L96 240 Q60 228 24 240 Z', 'M28 316 L92 316 L96 236 Q60 260 24 236 Z', 'M28 316 L92 316 L96 240 Q60 228 24 240 Z'] }}
          transition={{ duration: 0.4, repeat: 5 }}
        />
        <rect x="16" y="178" width="88" height="14" rx="5" fill="#FFB627" stroke={INK} strokeWidth="3" />
      </motion.g>
    </motion.g>
  )
}

function Muddler({ g }) {
  const top = g.rimY - 90
  return (
    <motion.g
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: [0, 40, 10, 40, 10, 40, 0], opacity: 1 }}
      exit={exitFade}
      transition={{ duration: 1.8, ease: 'easeInOut' }}
    >
      <rect x="191" y={top} width="18" height={g.bottom - top - 50} rx="8" fill="#D9A066" stroke={INK} strokeWidth="3" />
      <rect x="186" y={g.bottom - 54} width="28" height="12" rx="5" fill="#B87333" stroke={INK} strokeWidth="3" />
    </motion.g>
  )
}

function Spoon({ g }) {
  const top = g.rimY - 80
  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, x: [0, -22, 22, -22, 22, 0] }}
      exit={exitFade}
      transition={{ duration: 2, ease: 'easeInOut' }}
    >
      <line x1="200" y1={top} x2="200" y2={g.bottom - 16} stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <line x1="200" y1={top} x2="200" y2={g.bottom - 16} stroke="#DCE3EA" strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
      <ellipse cx="200" cy={g.bottom - 14} rx="9" ry="5" fill="#DCE3EA" stroke={INK} strokeWidth="3" />
      <circle cx="200" cy={top - 6} r="7" fill="#FFB627" stroke={INK} strokeWidth="3" />
    </motion.g>
  )
}

function Snow({ g }) {
  return (
    <motion.g exit={exitFade}>
      {[...Array(10)].map((_, i) => (
        <motion.text
          key={i}
          x={g.rimL + rand(i) * (g.rimR - g.rimL)}
          y={g.rimY + 20 + rand(i + 4) * 160}
          fontSize={14 + rand(i + 2) * 14}
          fill="#47C6FF"
          textAnchor="middle"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1, 0.6] }}
          transition={{ duration: 1.6, delay: i * 0.12 }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          ✻
        </motion.text>
      ))}
    </motion.g>
  )
}

function Sparkle({ g }) {
  return (
    <motion.g exit={exitFade}>
      <motion.path
        d={`M${g.rimL - 30} ${g.rimY - 4} q 20 -30 40 0`}
        stroke="#FFB627" strokeWidth="4" fill="none" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }}
      />
      <motion.circle
        cx={g.rimL + 10} cy={g.rimY} r="16" fill="#C7E23C" stroke={INK} strokeWidth="3"
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: [-40, 0, g.rimR - g.rimL - 20], opacity: [0, 1, 0] }}
        transition={{ duration: 1.8 }}
      />
    </motion.g>
  )
}

function Garnish({ type, g, slot, animate, surface }) {
  const right = { x: g.rimR - 10, y: g.rimY }
  const left = { x: g.rimL + 30, y: g.rimY - 4 }
  const at = slot === 0 ? right : left
  const pop = animate
    ? { initial: { scale: 0, rotate: -40 }, animate: { scale: 1, rotate: 0 }, transition: { type: 'spring', stiffness: 260, damping: 12, delay: 0.3 + slot * 0.35 } }
    : { initial: false }
  const wrap = (children) => (
    <motion.g {...pop} style={{ originX: `${at.x}px`, originY: `${at.y}px`, transformBox: 'view-box' }}>
      {children}
    </motion.g>
  )
  switch (type) {
    case 'lime':
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <circle r="26" fill="#B7D84B" stroke={INK} strokeWidth="3" />
          <circle r="19" fill="#E7F59A" />
          {[0, 60, 120, 180, 240, 300].map((d) => (
            <line key={d} x1="0" y1="0" x2={19 * Math.cos((d * Math.PI) / 180)} y2={19 * Math.sin((d * Math.PI) / 180)} stroke="#B7D84B" strokeWidth="2.5" />
          ))}
          <rect x="-3" y="-2" width="6" height="30" fill="#fff" opacity="0" />
        </g>,
      )
    case 'mint':
      return wrap(
        <g transform={`translate(${at.x} ${at.y - 10})`}>
          <path d="M0 30 L0 -10" stroke="#1E7A3A" strokeWidth="4" strokeLinecap="round" />
          {[[-14, -18, -30], [14, -22, 30], [-10, 0, -50], [12, 4, 45], [0, -34, 0]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx="9" ry="16" transform={`rotate(${r} ${x} ${y})`} fill="#2FA84F" stroke={INK} strokeWidth="2.5" />
          ))}
        </g>,
      )
    case 'chilli':
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <path d="M-6 -6 C 10 -30, 40 -10, 30 40 C 26 20, 10 0, -6 -6 Z" fill="#3BAA3B" stroke={INK} strokeWidth="3" />
          <path d="M-6 -6 l -10 -12" stroke="#1E7A3A" strokeWidth="4" strokeLinecap="round" />
        </g>,
      )
    case 'orange':
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <path d="M-10 -14 C 20 -30, 34 0, 10 10 C -6 16, 0 36, 18 40" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
          <path d="M-10 -14 C 20 -30, 34 0, 10 10 C -6 16, 0 36, 18 40" fill="none" stroke="#FF9A1F" strokeWidth="6" strokeLinecap="round" />
        </g>,
      )
    case 'cinnamon':
      return wrap(
        <g transform={`translate(${at.x + 10} ${at.y - 34}) rotate(18)`}>
          <rect x="-7" y="0" width="14" height="96" rx="6" fill="#8B4A23" stroke={INK} strokeWidth="3" />
          <line x1="-2" y1="8" x2="-2" y2="88" stroke="#C47A2C" strokeWidth="2" />
        </g>,
      )
    case 'paan':
      return wrap(
        <g transform={`translate(${at.x} ${at.y - 6}) rotate(-20)`}>
          <path d="M0 34 C -34 10, -30 -26, 0 -16 C 30 -26, 34 10, 0 34 Z" fill="#4C9A2A" stroke={INK} strokeWidth="3" />
          <path d="M0 30 L0 -14 M0 4 L-12 -6 M0 4 L12 -6 M0 18 L-14 8 M0 18 L14 8" stroke="#9CCB5B" strokeWidth="2" />
        </g>,
      )
    case 'mango':
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <path d="M-28 -6 Q 0 34 28 -6 Q 0 10 -28 -6 Z" fill="#E6E68A" stroke={INK} strokeWidth="3" />
          <path d="M-28 -6 Q 0 10 28 -6" stroke="#8DB52A" strokeWidth="4" fill="none" />
        </g>,
      )
    case 'guava':
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <circle r="25" fill="#C7E23C" stroke={INK} strokeWidth="3" />
          <circle r="19" fill="#F59A9A" />
          {[...Array(7)].map((_, i) => (
            <circle key={i} cx={10 * Math.cos(i)} cy={10 * Math.sin(i * 1.3)} r="2" fill="#FFF1E6" />
          ))}
        </g>,
      )
    case 'watermelon':
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <path d="M-30 0 L30 0 L0 46 Z" fill="#FF4F6D" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M-30 0 L30 0" stroke="#1FBF75" strokeWidth="8" />
          <path d="M-30 0 L30 0" stroke={INK} strokeWidth="2" transform="translate(0 -4)" />
          {[-10, 4, -2].map((x, i) => <ellipse key={i} cx={x + i * 4} cy={12 + i * 8} rx="2" ry="3.5" fill={INK} />)}
        </g>,
      )
    case 'pineapple':
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <path d="M-6 -18 L-14 -40 M0 -18 L0 -44 M6 -18 L14 -40" stroke="#1E7A3A" strokeWidth="6" strokeLinecap="round" />
          <path d="M-30 -14 L30 -14 L0 34 Z" fill="#F7D85A" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M-30 -14 L30 -14" stroke="#E0A526" strokeWidth="6" />
          {[-12, 0, 12].map((x) => <circle key={x} cx={x / 2} cy={x === 0 ? 4 : -4} r="2.2" fill="#C8891A" />)}
        </g>,
      )
    case 'beans':
      return (
        <g>
          {[-22, 0, 22].map((dx, i) => (
            <motion.g
              key={i}
              initial={animate ? { y: -80, opacity: 0 } : false}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.15, type: 'spring', stiffness: 200, damping: 14 }}
            >
              <ellipse cx={200 + dx} cy={surface - 2} rx="9" ry="6" fill="#3A1F12" stroke={INK} strokeWidth="2" transform={`rotate(${dx} ${200 + dx} ${surface - 2})`} />
              <path d={`M${194 + dx} ${surface - 2} Q ${200 + dx} ${surface - 6} ${206 + dx} ${surface - 2}`} stroke="#8B4A23" strokeWidth="1.5" fill="none" />
            </motion.g>
          ))}
        </g>
      )
    case 'pista':
      return (
        <g>
          {[...Array(16)].map((_, i) => (
            <motion.circle
              key={i}
              cx={g.xL + 10 + rand(i + 20) * (g.xR - g.xL - 20)}
              cy={surface + 3 + rand(i + 30) * 6}
              r={2.5 + rand(i) * 2}
              fill={i % 3 === 0 ? '#E25C8A' : '#8DB52A'}
              stroke={INK} strokeWidth="0.8"
              initial={animate ? { cy: g.rimY - 60, opacity: 0 } : false}
              animate={{ cy: surface + 3 + rand(i + 30) * 6, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.05, duration: 0.6 }}
            />
          ))}
        </g>
      )
    case 'lemon':
    case 'grapefruit':
    case 'cucumber': {
      const [rind, flesh, line] = { lemon: ['#F6D33C', '#FFF3A6', '#F6D33C'], grapefruit: ['#F28C6B', '#FFC2B0', '#F28C6B'], cucumber: ['#2E7D32', '#D8EFA8', '#B5DC7A'] }[type]
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <circle r="26" fill={rind} stroke={INK} strokeWidth="3" />
          <circle r="19" fill={flesh} />
          {type === 'cucumber'
            ? [0, 72, 144, 216, 288].map((d) => <ellipse key={d} cx={8 * Math.cos((d * Math.PI) / 180)} cy={8 * Math.sin((d * Math.PI) / 180)} rx="2" ry="3.4" fill="#F4FBE6" stroke={line} strokeWidth="1" transform={`rotate(${d + 90} ${8 * Math.cos((d * Math.PI) / 180)} ${8 * Math.sin((d * Math.PI) / 180)})`} />)
            : [0, 60, 120, 180, 240, 300].map((d) => <line key={d} x1="0" y1="0" x2={19 * Math.cos((d * Math.PI) / 180)} y2={19 * Math.sin((d * Math.PI) / 180)} stroke={line} strokeWidth="2.5" />)}
        </g>,
      )
    }
    case 'kiwi':
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <circle r="26" fill="#8A6A3A" stroke={INK} strokeWidth="3" />
          <circle r="21" fill="#8DC63F" />
          <circle r="7" fill="#F1F7D2" />
          {[...Array(12)].map((_, i) => {
            const a = (i / 12) * Math.PI * 2
            return <ellipse key={i} cx={11 * Math.cos(a)} cy={11 * Math.sin(a)} rx="1.4" ry="2.4" fill={INK} transform={`rotate(${(a * 180) / Math.PI + 90} ${11 * Math.cos(a)} ${11 * Math.sin(a)})`} />
          })}
        </g>,
      )
    case 'basil':
      return wrap(
        <g transform={`translate(${at.x} ${at.y - 10})`}>
          <path d="M0 30 L0 -6" stroke="#2E7D32" strokeWidth="4" strokeLinecap="round" />
          {[[-15, -10, -40], [15, -12, 40], [0, -30, 0]].map(([x, y, r], i) => (
            <g key={i} transform={`rotate(${r} ${x} ${y})`}>
              <ellipse cx={x} cy={y} rx="13" ry="19" fill="#3E9B3A" stroke={INK} strokeWidth="2.5" />
              <path d={`M${x} ${y + 16} L${x} ${y - 16}`} stroke="#8CCB6E" strokeWidth="2" />
            </g>
          ))}
        </g>,
      )
    case 'curry':
      return wrap(
        <g transform={`translate(${at.x} ${at.y + 6}) rotate(-25)`}>
          <path d="M0 30 L0 -50" stroke="#3E5B22" strokeWidth="3.5" strokeLinecap="round" />
          {[20, 4, -12, -28].map((y, i) => (
            <g key={i}>
              <ellipse cx="-10" cy={y} rx="11" ry="5" transform={`rotate(-25 -10 ${y})`} fill="#2E7D32" stroke={INK} strokeWidth="2" />
              <ellipse cx="10" cy={y - 4} rx="11" ry="5" transform={`rotate(25 10 ${y - 4})`} fill="#2E7D32" stroke={INK} strokeWidth="2" />
            </g>
          ))}
          <ellipse cx="0" cy="-48" rx="5" ry="10" fill="#2E7D32" stroke={INK} strokeWidth="2" />
        </g>,
      )
    case 'rosemary':
      return wrap(
        <g transform={`translate(${at.x} ${at.y + 10}) rotate(20)`}>
          <path d="M0 40 L0 -60" stroke="#6B4E2E" strokeWidth="4" strokeLinecap="round" />
          {[...Array(11)].map((_, i) => {
            const y = 30 - i * 8.5
            return (
              <g key={i} stroke="#5F8A55" strokeWidth="4" strokeLinecap="round">
                <line x1="0" y1={y} x2="-13" y2={y - 8} />
                <line x1="0" y1={y} x2="13" y2={y - 8} />
              </g>
            )
          })}
        </g>,
      )
    case 'cherry':
      return wrap(
        <g transform={`translate(${at.x} ${at.y})`}>
          <path d="M-12 14 Q -6 -20 8 -34 M12 18 Q 10 -14 8 -34" stroke="#3E6B22" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="-12" cy="20" r="13" fill="#B0102A" stroke={INK} strokeWidth="3" />
          <circle cx="12" cy="24" r="13" fill="#C8183A" stroke={INK} strokeWidth="3" />
          <circle cx="-16" cy="15" r="3.5" fill="#fff" opacity="0.7" />
          <circle cx="8" cy="19" r="3.5" fill="#fff" opacity="0.7" />
        </g>,
      )
    case 'star':
      return wrap(
        <g transform={`translate(${at.x} ${at.y - 4})`}>
          {[...Array(8)].map((_, i) => (
            <ellipse key={i} cx="0" cy="-14" rx="6" ry="14" transform={`rotate(${i * 45})`} fill="#8B4A23" stroke={INK} strokeWidth="2.2" />
          ))}
          <circle r="6" fill="#5A2E12" stroke={INK} strokeWidth="2" />
          {[...Array(8)].map((_, i) => <circle key={i} cx={18 * Math.sin((i * Math.PI) / 4)} cy={-18 * Math.cos((i * Math.PI) / 4)} r="2.4" fill="#D9A15C" />)}
        </g>,
      )
    case 'flower':
      return wrap(
        <g transform={`translate(${at.x} ${at.y - 4}) rotate(-15)`}>
          {[0, 72, 144, 216, 288].map((d) => (
            <ellipse key={d} cx="0" cy="-15" rx="11" ry="16" transform={`rotate(${d})`} fill="#2B3DB8" stroke={INK} strokeWidth="2.5" />
          ))}
          <circle r="8" fill="#F6F0D8" stroke={INK} strokeWidth="2" />
          <circle r="3.5" fill="#FFB627" />
        </g>,
      )
    case 'anar':
    case 'dust':
    case 'marshmallow': {
      const n = type === 'marshmallow' ? 5 : type === 'anar' ? 14 : 22
      return (
        <g>
          {[...Array(n)].map((_, i) => {
            const cx = g.xL + 16 + rand(i + 40) * (g.xR - g.xL - 32)
            const cy = surface + 2 + rand(i + 50) * 5
            const from = animate ? { opacity: 0, y: -60 } : false
            const t = { delay: 0.2 + i * 0.05, duration: 0.6 }
            if (type === 'marshmallow') {
              return (
                <motion.rect key={i} x={cx - 11} y={cy - 12} width="22" height="18" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="2"
                  transform={`rotate(${(rand(i) - 0.5) * 40} ${cx} ${cy})`} initial={from} animate={{ opacity: 1, y: 0 }} transition={t} />
              )
            }
            return (
              <motion.circle key={i} cx={cx} cy={cy} r={type === 'anar' ? 4.5 : 1.8 + rand(i) * 1.6}
                fill={type === 'anar' ? '#C2143B' : '#8B4A23'} stroke={type === 'anar' ? INK : 'none'} strokeWidth="1.2"
                initial={from} animate={{ opacity: 1, y: 0 }} transition={t} />
            )
          })}
        </g>
      )
    }
    default:
      return null
  }
}
