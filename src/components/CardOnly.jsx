import { MotionConfig } from 'motion/react'
import ShareCard from './ShareCard.jsx'
import { DRINKS } from '../data/drinks.js'
import { buildPlan, decodePlan } from '../lib/match.js'

// ?card=<drink-id> | home | invite | invite-<theme> | plan-<code>
export default function CardOnly({ id, format }) {
  const drink = DRINKS.find((d) => d.id === id)
  const answers = id.startsWith('plan-') ? decodePlan(id.slice(5)) : null
  const kind = drink ? 'drink' : answers ? 'plan' : id === 'home' ? 'home' : /^invite(-[a-z]+)?$/.test(id) ? 'invite' : null
  const party = id.startsWith('invite-') ? { theme: id.slice(7) } : null
  if (!kind) return <p>No card called {id}</p>
  return (
    <MotionConfig reducedMotion="always">
      <div style={{ display: 'inline-block' }}>
        <ShareCard kind={kind} drink={drink} party={party} plan={answers ? buildPlan(answers) : null} format={format} />
      </div>
    </MotionConfig>
  )
}
