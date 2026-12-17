import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { TEMPO_DADOS_ESTAVEIS } from '@/shared/api/queryClient'
import { servicosSupabase } from '@/features/estoque/catalogo/services/servicosRepositorio'
import type { DadosServico } from '@/features/estoque/catalogo/domain/servico'

const repositorio = servicosSupabase

export const chavesServicos = {
  todas: ['servicos'] as const,
  lista: (lavaJatoId: string, busca: string) => ['servicos', lavaJatoId, busca] as const,
}

export function useServicos(busca: string) {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chavesServicos.lista(lavaJatoId, busca),
    queryFn: () => repositorio.listar(lavaJatoId, busca),
    placeholderData: keepPreviousData,
    staleTime: TEMPO_DADOS_ESTAVEIS,
  })
}

function useInvalidarServicos() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: chavesServicos.todas })
}

export function useCriarServico() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarServicos()
  return useMutation({
    mutationFn: (d: DadosServico) => repositorio.criar(lavaJatoId, d),
    onSuccess: invalidar,
  })
}

export function useAtualizarServico() {
  const invalidar = useInvalidarServicos()
  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: DadosServico }) =>
      repositorio.atualizar(id, dados),
    onSuccess: invalidar,
  })
}

export function useExcluirServico() {
  const invalidar = useInvalidarServicos()
  return useMutation({ mutationFn: (id: string) => repositorio.excluir(id), onSuccess: invalidar })
}
