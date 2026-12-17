import { QueryClientProvider } from '@tanstack/react-query'
import { CacheProvider } from '@emotion/react'
import createCache from '@emotion/cache'
import { BrowserRouter } from 'react-router-dom'
import { queryClient } from '@/shared/api/queryClient'
import { SessaoProvider } from '@/shared/contexts/SessaoContext'
import { TemaProvider } from '@/shared/contexts/TemaContext'
import { ToastProvider } from '@/shared/contexts/ToastContext'
import { Rotas } from '@/app/routes/Rotas'

// Estilos do MUI (ícones) entram no topo do <head>: o CSS do Design System, que vem depois, prevalece.
const cacheDoMui = createCache({ key: 'mui', prepend: true })

export function App() {
  return (
    <CacheProvider value={cacheDoMui}>
      <QueryClientProvider client={queryClient}>
        <TemaProvider>
          <ToastProvider>
            <BrowserRouter>
              <SessaoProvider>
                <Rotas />
              </SessaoProvider>
            </BrowserRouter>
          </ToastProvider>
        </TemaProvider>
      </QueryClientProvider>
    </CacheProvider>
  )
}
