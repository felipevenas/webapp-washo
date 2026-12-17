import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { acessoSupabase } from '@/features/funcionarios/services/acessoRepositorio'
import { chavesFuncionarios } from '@/features/funcionarios/hooks/useFuncionarios'

const repositorio = acessoSupabase
const chaveConvite = (funcionarioId: string) => ['funcionarios', 'convite', funcionarioId] as const

export function useConvitePendente(funcionarioId: string) {
  return useQuery({
    queryKey: chaveConvite(funcionarioId),
    queryFn: () => repositorio.convitePendente(funcionarioId),
  })
}

export function useGerarConvite(funcionarioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => repositorio.gerarConvite(funcionarioId),
    onSuccess: () => qc.invalidateQueries({ queryKey: chaveConvite(funcionarioId) }),
  })
}

export function useRemoverAcesso(funcionarioId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => repositorio.removerAcesso(funcionarioId),
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: chaveConvite(funcionarioId) }),
        qc.invalidateQueries({ queryKey: chavesFuncionarios.todas }),
      ]),
  })
}
