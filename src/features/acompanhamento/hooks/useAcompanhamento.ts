import { useQuery } from '@tanstack/react-query'
import { acompanhamentoSupabase } from '@/features/acompanhamento/services/acompanhamentoService'
import { deveAtualizar } from '@/features/acompanhamento/domain/acompanhamento'

const service = acompanhamentoSupabase
const INTERVALO_MS = 20_000

export function useAcompanhamento(token: string) {
  return useQuery({
    queryKey: ['acompanhamento', token],
    queryFn: () => service.buscar(token),
    // Polling leve enquanto a lavagem anda; para quando fica pronta ou o link expira.
    refetchInterval: (query) => (deveAtualizar(query.state.data) ? INTERVALO_MS : false),
    // O cliente volta para a aba: confere se mudou de etapa (ou se o link expirou).
    refetchOnWindowFocus: true,
    staleTime: 0,
  })
}
