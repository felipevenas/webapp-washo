import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { TEMPO_DADOS_ESTAVEIS } from '@/shared/api/queryClient'
import {
  funcionariosSupabase,
  type FiltrosFuncionarios,
} from '@/features/funcionarios/services/funcionariosRepositorio'
import type { DadosFuncionario } from '@/features/funcionarios/domain/funcionario'

const repositorio = funcionariosSupabase

export const chavesFuncionarios = {
  todas: ['funcionarios'] as const,
  lista: (lavaJatoId: string, filtros: FiltrosFuncionarios) =>
    ['funcionarios', lavaJatoId, filtros.situacao, filtros.busca ?? ''] as const,
}

export function useFuncionarios(filtros: FiltrosFuncionarios) {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chavesFuncionarios.lista(lavaJatoId, filtros),
    queryFn: () => repositorio.listar(lavaJatoId, filtros),
    placeholderData: keepPreviousData,
    staleTime: TEMPO_DADOS_ESTAVEIS,
  })
}

function useInvalidarFuncionarios() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: chavesFuncionarios.todas })
}

export function useCriarFuncionario() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarFuncionarios()
  return useMutation({
    mutationFn: (d: DadosFuncionario) => repositorio.criar(lavaJatoId, d),
    onSuccess: invalidar,
  })
}

export function useAtualizarFuncionario() {
  const invalidar = useInvalidarFuncionarios()
  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: DadosFuncionario }) =>
      repositorio.atualizar(id, dados),
    onSuccess: invalidar,
  })
}

export function useExcluirFuncionario() {
  const invalidar = useInvalidarFuncionarios()
  return useMutation({ mutationFn: (id: string) => repositorio.excluir(id), onSuccess: invalidar })
}
