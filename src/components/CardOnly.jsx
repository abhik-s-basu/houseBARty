import { MotionConfig } from 'motion/react'
import ShareCard from './ShareCard.jsx'
import { DRINKS } from '../data/drinks.js'
import { buildPlan, decodePlan } from '../lib/match.js'

// ?card=<drink-id> | home | invite | plan-<code>
export default function CardOnly({ id, format }) {
  const drink = DRINKS.find((d) => d.id === id)
  const answers = id.startsWith('plan-') ? decodePlan(id.slice(5)) : null
  const kind = drink ? 'drink' : answers ? 'plan' : id === 'home' ? 'home' : id === 'invite' ? 'invite' : null
  if (!kind) return <p>No card called {id}</p>
  return (
    <MotionConfig reducedMotion="always">
      <div style={{ display: 'inline-block' }}>
        <ShareCard kind={kind} drink={drink} plan={answers ? buildPlan(answers) : null} format={format} />
      </div>
    </MotionConfig>
  )
}
