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
const CardOnly = lazy(() => import('./components/CardOnly.jsx'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      {params.has('card')
        ? <Suspense fallback={null}><CardOnly id={params.get('card')} format={params.get('format') || 'og'} /></Suspense>
        : <App />}
    </MotionConfig>
  </StrictMode>,
)
