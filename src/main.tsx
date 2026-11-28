import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// A redação é uma página à parte (e só é baixada por quem abre /redacao).
const Redacao = lazy(() => import('./paginas/Redacao'))
const naRedacao = location.pathname.replace(/\/+$/, '') === '/redacao'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {naRedacao ? (
      <Suspense fallback={null}>
        <Redacao />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
