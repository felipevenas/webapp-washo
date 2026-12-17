import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { queryClient } from '@/shared/api/queryClient'
import { SessaoProvider } from '@/shared/contexts/SessaoContext'
import { TemaProvider } from '@/shared/contexts/TemaContext'
import { ToastProvider } from '@/shared/contexts/ToastContext'
import { Rotas } from '@/app/routes/Rotas'

export function App() {
  return (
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
  )
}
