// The drawings for each invite design (src/data/inviteThemes.js). Every piece is placed and sized
// in styles.css (.dc-*) in container units, so the same drawing fits the 1080 px share card, the
// guest's invite on a phone and the theme picker's thumbnails.
const Snowflake = ({ className }) => (
  <svg className={`dc ${className}`} viewBox="-12 -12 24 24" aria-hidden="true">
    {[0, 60, 120].map((r) => (
      <g key={r} transform={`rotate(${r})`}>
        <path d="M0 -10 V10 M-3 -7 L0 -4 L3 -7 M-3 7 L0 4 L3 7" />
      </g>
    ))}
  </svg>
)

const Burst = ({ className }) => (
  <svg className={`dc ${className}`} viewBox="-50 -50 100 100" aria-hidden="true">
    {Array.from({ length: 16 }, (_, i) => (
      <g key={i} transform={`rotate(${i * 22.5})`}>
        <path d={i % 2 ? 'M0 -14 V-34' : 'M0 -18 V-46'} />
        <circle cx="0" cy={i % 2 ? -40 : -50} r={i % 2 ? 2.2 : 3} />
      </g>
    ))}
  </svg>
)

const Star = ({ className }) => (
  <svg className={`dc ${className}`} viewBox="-10 -10 20 20" aria-hidden="true">
    <path d="M0 -10 C1 -2, 2 -1, 10 0 C2 1, 1 2, 0 10 C-1 2, -2 1, -10 0 C-2 -1, -1 -2, 0 -10 Z" />
  </svg>
)

const Balloon = ({ className }) => (
  <svg className={`dc ${className}`} viewBox="0 0 40 90" aria-hidden="true">
    <path className="dc-string" d="M20 52 C14 62, 26 70, 18 88" />
    <path d="M20 2 C34 2, 38 18, 36 26 C33 40, 24 48, 20 50 C16 48, 7 40, 4 26 C2 18, 6 2, 20 2 Z" />
    <path className="dc-knot" d="M17 50 L23 50 L21 55 L19 55 Z" />
    <ellipse className="dc-shine" cx="13" cy="15" rx="3.5" ry="6" transform="rotate(20 13 15)" />
  </svg>
)

const MirrorBall = ({ className }) => (
  <svg className={`dc ${className}`} viewBox="0 0 100 130" aria-hidden="true">
    <path className="dc-string" d="M50 0 V24" />
    <defs><clipPath id="dc-ball"><circle cx="50" cy="72" r="44" /></clipPath></defs>
    <circle cx="50" cy="72" r="44" />
    <g clipPath="url(#dc-ball)" className="dc-tiles">
      {Array.from({ length: 9 }, (_, i) => <path key={`h${i}`} d={`M0 ${32 + i * 10} H100`} />)}
      {Array.from({ length: 11 }, (_, i) => <path key={`v${i}`} d={`M${4 + i * 10} 20 C${-4 + i * 10 + (i - 5) * -3} 72, ${-4 + i * 10 + (i - 5) * -3} 72, ${4 + i * 10} 124`} />)}
    </g>
    <circle className="dc-shine" cx="34" cy="54" r="9" />
    <circle cx="50" cy="72" r="44" className="dc-rim" />
  </svg>
)

const Sun = ({ className }) => (
  <svg className={`dc ${className}`} viewBox="0 0 200 100" aria-hidden="true">
    <defs>
      <linearGradient id="dc-sun" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE07A" /><stop offset="1" stopColor="#FF6B3D" />
      </linearGradient>
      <mask id="dc-sun-cut">
        <rect width="200" height="100" fill="#fff" />
        {[58, 70, 80, 88, 94].map((y, i) => <rect key={y} x="0" y={y} width="200" height={2 + i} fill="#000" />)}
      </mask>
    </defs>
    <circle cx="100" cy="100" r="96" fill="url(#dc-sun)" mask="url(#dc-sun-cut)" />
  </svg>
)

const Bird = ({ className }) => (
  <svg className={`dc ${className}`} viewBox="0 0 30 12" aria-hidden="true"><path d="M1 3 Q8 1, 15 9 Q22 1, 29 3" /></svg>
)

// An art-deco fan from the top-right corner
const Fan = ({ className }) => (
  <svg className={`dc ${className}`} viewBox="0 0 100 100" aria-hidden="true">
    {[30, 60, 92].map((r) => <path key={r} d={`M${100 - r} 0 A${r} ${r} 0 0 0 100 ${r}`} />)}
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i * 10 * Math.PI) / 180
      return <path key={i} d={`M100 0 L${(100 - 92 * Math.cos(a)).toFixed(1)} ${(92 * Math.sin(a)).toFixed(1)}`} />
    })}
  </svg>
)

// A palm frond: a curved stem with leaflets either side
const Frond = ({ className }) => {
  const at = (t) => [100 * t * t, 100 - 100 * (2 * t - t * t)]
  const leaves = []
  for (let i = 2; i <= 13; i++) {
    const t = i / 14
    const [x, y] = at(t)
    const [x2, y2] = at(t + 0.01)
    const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI
    const len = 26 - Math.abs(i - 7) * 2
    for (const side of [-1, 1]) {
      leaves.push(<ellipse key={`${i}${side}`} cx={x} cy={y} rx={len} ry="4.5" transform={`rotate(${ang + side * 55} ${x} ${y}) translate(${len * 0.9} 0)`} />)
    }
  }
  return (
    <svg className={`dc ${className}`} viewBox="-30 -30 160 160" aria-hidden="true">
      {leaves}
      <path className="dc-stem" d="M0 100 Q0 0 100 0" />
    </svg>
  )
}

export default function ThemeDeco({ theme, year }) {
  if (theme === 'cocktail') {
    return (
      <span className="dc-wrap" aria-hidden="true">
        <span className="dc-frame" />
        <Fan className="dc-fan dc-f1" /><Fan className="dc-fan dc-f2" />
        {[1, 2, 3].map((n) => <Star key={n} className={`dc-star dc-t${n}`} />)}
      </span>
    )
  }
  if (theme === 'filmy') {
    return (
      <span className="dc-wrap" aria-hidden="true">
        <span className="dc-rays" />
        <span className="dc-bulbs dc-bulbs-top" /><span className="dc-bulbs dc-bulbs-bottom" />
      </span>
    )
  }
  if (theme === 'tropical') {
    return (
      <span className="dc-wrap" aria-hidden="true">
        <Frond className="dc-frond dc-p1" /><Frond className="dc-frond dc-p2" /><Frond className="dc-frond dc-p3" />
      </span>
    )
  }
  if (theme === 'christmas') {
    return (
      <span className="dc-wrap" aria-hidden="true">
        <span className="dc-ribbon-v" />
        <svg className="dc dc-bow" viewBox="0 0 64 44">
          <path d="M30 22 L20 41 L26 38 L29 43 L33 23 Z" /><path d="M34 22 L44 41 L38 38 L35 43 L31 23 Z" />
          <path d="M32 20 C22 2, 3 3, 5 15 C7 27, 22 27, 32 20 Z" /><path d="M32 20 C42 2, 61 3, 59 15 C57 27, 42 27, 32 20 Z" />
          <rect x="26.5" y="14" width="11" height="12" rx="4" />
        </svg>
        {[1, 2, 3, 4, 5, 6].map((n) => <Snowflake key={n} className={`dc-snow dc-s${n}`} />)}
      </span>
    )
  }
  if (theme === 'newyear') {
    return (
      <span className="dc-wrap" aria-hidden="true">
        {year && <span className="dc-year">{year}</span>}
        <Burst className="dc-burst dc-b1" /><Burst className="dc-burst dc-b2" /><Burst className="dc-burst dc-b3" />
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`dc-star dc-t${n}`} />)}
      </span>
    )
  }
  if (theme === 'birthday') {
    return (
      <span className="dc-wrap" aria-hidden="true">
        <Balloon className="dc-balloon dc-l1" /><Balloon className="dc-balloon dc-l2" /><Balloon className="dc-balloon dc-l3" />
      </span>
    )
  }
  if (theme === 'disco') {
    return (
      <span className="dc-wrap" aria-hidden="true">
        <span className="dc-beams" />
        <MirrorBall className="dc-ball" />
        {[1, 2, 3, 4].map((n) => <Star key={n} className={`dc-star dc-t${n}`} />)}
      </span>
    )
  }
  if (theme === 'sundowner') {
    return (
      <span className="dc-wrap" aria-hidden="true">
        <Sun className="dc-sun" />
        <Bird className="dc-bird dc-d1" /><Bird className="dc-bird dc-d2" /><Bird className="dc-bird dc-d3" />
      </span>
    )
  }
  return null
}

// The year a New Year's party welcomes: the party's date decides, else today
export function nyYear(date) {
  const d = date ? new Date(`${date}T12:00:00`) : new Date()
  return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear()
}
