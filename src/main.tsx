// Ordem: bundle.css (traz o @import das fontes) → tokens → layout da aplicação.
import '@/shared/design-system/bundle.css'
import '@/shared/design-system/tokens.css'
import '@/app/app.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import { ligarRipple } from '@/shared/design-system/washo'

ligarRipple()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
