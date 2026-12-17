import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/bricolage-grotesque/wdth.css'
import '@fontsource/yatra-one/devanagari.css'
import '@fontsource/yatra-one/latin.css'
import './styles.css'
import App from './App.jsx'

// ?card=<drink-id|home>&format=og draws one share card on its own (used by scripts/og.mjs)
const params = new URLSearchParams(location.search)

// /d/<drink-id>/ is the drink's own page (built by scripts/prerender.mjs for search engines and
// link previews). Inside the app it is the same as #<drink-id>, so switch to that before rendering.
const drinkPath = location.pathname.match(/^\/d\/([a-z0-9-]+)\/?$/)
if (drinkPath) history.replaceState(null, '', `/${location.search}#${drinkPath[1]}`)
const CardOnly = lazy(() => import('./components/CardOnly.jsx'))

// /p/<party-id> is a party room: the invite for guests, the dashboard for its host
const partyPath = location.pathname.match(/^\/p\/([a-z0-9-]+)\/?$/)
const PartyRoom = lazy(() => import('./components/PartyRoom.jsx'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      {params.has('card')
        ? <Suspense fallback={null}><CardOnly id={params.get('card')} format={params.get('format') || 'og'} /></Suspense>
        : partyPath
          ? <Suspense fallback={null}><PartyRoom id={partyPath[1]} /></Suspense>
          : <App />}
    </MotionConfig>
  </StrictMode>,
)
