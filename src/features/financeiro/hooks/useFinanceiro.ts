import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import {
  financeiroSupabase,
  type FinanceiroRepositorio,
} from '@/features/financeiro/services/financeiroRepositorio'
import type { DadosLancamento } from '@/features/financeiro/domain/financeiro'

const repositorio: FinanceiroRepositorio = financeiroSupabase

const chave = (lavaJatoId: string, ...partes: string[]) => ['financeiro', lavaJatoId, ...partes]

function useInvalidarFinanceiro() {
  const queryClient = useQueryClient()
  const lavaJatoId = useLavaJatoId()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['financeiro', lavaJatoId] })
  }
}

export function useLancamentos(mes: string) {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave(lavaJatoId, 'lancamentos', mes),
    queryFn: () => repositorio.listar(lavaJatoId, mes),
    placeholderData: keepPreviousData,
  })
}

export function useMetaFinanceira(mes: string) {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave(lavaJatoId, 'meta', mes),
    queryFn: () => repositorio.obterMeta(lavaJatoId, mes),
    placeholderData: keepPreviousData,
  })
}

export function useSalvarLancamento() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarFinanceiro()
  return useMutation({
    mutationFn: ({ id, dados }: { id?: string; dados: DadosLancamento }) =>
      id
        ? repositorio.atualizar(lavaJatoId, id, dados)
        : repositorio.criar(lavaJatoId, dados),
    onSuccess: invalidar,
  })
}

export function useExcluirLancamento() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarFinanceiro()
  return useMutation({
    mutationFn: (id: string) => repositorio.excluir(lavaJatoId, id),
    onSuccess: invalidar,
  })
}

export function useSalvarMeta() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarFinanceiro()
  return useMutation({
    mutationFn: ({ mes, valorCentavos }: { mes: string; valorCentavos: number }) =>
      repositorio.salvarMeta(lavaJatoId, mes, valorCentavos),
    onSuccess: invalidar,
  })
}
