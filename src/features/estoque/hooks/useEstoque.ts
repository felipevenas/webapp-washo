import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import {
  estoqueSupabase,
  type EstoqueRepositorio,
} from '@/features/estoque/services/estoqueRepositorio'
import type { DadosMovimento } from '@/features/estoque/domain/estoque'

const repositorio: EstoqueRepositorio = estoqueSupabase

export function useProdutosEstoque() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: ['estoque', lavaJatoId, 'produtos'],
    queryFn: () => repositorio.listarProdutos(lavaJatoId),
  })
}

function useInvalidarEstoque() {
  const queryClient = useQueryClient()
  const lavaJatoId = useLavaJatoId()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['estoque', lavaJatoId] })
    void queryClient.invalidateQueries({ queryKey: ['servicos'] })
  }
}

export function useRegistrarMovimento() {
  const invalidar = useInvalidarEstoque()
  return useMutation({
    mutationFn: ({ produtoId, dados }: { produtoId: string; dados: DadosMovimento }) =>
      repositorio.registrarMovimento(produtoId, dados),
    onSuccess: invalidar,
  })
}

export function useAtualizarMinimo() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarEstoque()
  return useMutation({
    mutationFn: ({ produtoId, minimo }: { produtoId: string; minimo: number }) =>
      repositorio.atualizarMinimo(lavaJatoId, produtoId, minimo),
    onSuccess: invalidar,
  })
}
