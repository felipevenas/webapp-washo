import { QueryClient } from '@tanstack/react-query'

/**
 * Dados que só mudam por ação explícita do próprio lava-jato (configurações, catálogo,
 * membros). As mutations invalidam essas chaves, então não há por que refazer a busca a cada 30 s.
 */
export const TEMPO_DADOS_ESTAVEIS = 5 * 60_000

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
})
