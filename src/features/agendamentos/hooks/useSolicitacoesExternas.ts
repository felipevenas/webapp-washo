import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import {
  solicitacoesExternasSupabase,
  type SolicitacoesExternasRepositorio,
} from '@/features/agendamentos/services/solicitacoesExternasRepositorio'

const repositorio: SolicitacoesExternasRepositorio = solicitacoesExternasSupabase

export const chavesExternos = {
  todas: (lavaJatoId: string) => ['solicitacoes-externas', lavaJatoId] as const,
}

function useInvalidarExternos() {
  const lavaJatoId = useLavaJatoId()
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: chavesExternos.todas(lavaJatoId) })
    void queryClient.invalidateQueries({ queryKey: ['agendamentos'] })
    void queryClient.invalidateQueries({ queryKey: ['operacao', lavaJatoId] })
    void queryClient.invalidateQueries({ queryKey: ['checkin', lavaJatoId] })
    void queryClient.invalidateQueries({ queryKey: ['clientes'] })
    void queryClient.invalidateQueries({ queryKey: ['veiculos'] })
  }
}

export function useSolicitacoesExternasPendentes() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: [...chavesExternos.todas(lavaJatoId), 'pendentes'],
    queryFn: () => repositorio.listarPendentes(lavaJatoId),
    refetchInterval: 30_000,
  })
}

export function useAceitarSolicitacaoExterna() {
  const invalidar = useInvalidarExternos()
  return useMutation({
    mutationFn: (id: string) => repositorio.aceitar(id),
    onSuccess: invalidar,
  })
}

export function useRecusarSolicitacaoExterna() {
  const invalidar = useInvalidarExternos()
  return useMutation({
    mutationFn: (id: string) => repositorio.recusar(id),
    onSuccess: invalidar,
  })
}
