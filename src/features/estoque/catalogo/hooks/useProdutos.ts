import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { TEMPO_DADOS_ESTAVEIS } from '@/shared/api/queryClient'
import { produtosSupabase } from '@/features/estoque/catalogo/services/produtosRepositorio'
import { chavesProdutosDoServico } from '@/features/estoque/catalogo/hooks/useProdutosDoServico'
import type { DadosProduto } from '@/features/estoque/catalogo/domain/produto'

const repositorio = produtosSupabase

export const chavesProdutos = {
  todas: ['produtos'] as const,
  lista: (lavaJatoId: string, busca: string) => ['produtos', lavaJatoId, busca] as const,
}

export function useProdutos(busca: string) {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chavesProdutos.lista(lavaJatoId, busca),
    queryFn: () => repositorio.listar(lavaJatoId, busca),
    placeholderData: keepPreviousData,
    staleTime: TEMPO_DADOS_ESTAVEIS,
  })
}

/** Nome e unidade do produto aparecem nos vínculos com serviços: invalida os dois. */
function useInvalidarProdutos() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: chavesProdutosDoServico.todas })
    return queryClient.invalidateQueries({ queryKey: chavesProdutos.todas })
  }
}

export function useCriarProduto() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarProdutos()
  return useMutation({
    mutationFn: (d: DadosProduto) => repositorio.criar(lavaJatoId, d),
    onSuccess: invalidar,
  })
}

export function useAtualizarProduto() {
  const invalidar = useInvalidarProdutos()
  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: DadosProduto }) =>
      repositorio.atualizar(id, dados),
    onSuccess: invalidar,
  })
}

export function useExcluirProduto() {
  const invalidar = useInvalidarProdutos()
  return useMutation({ mutationFn: (id: string) => repositorio.excluir(id), onSuccess: invalidar })
}
