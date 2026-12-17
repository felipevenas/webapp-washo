import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { produtosDoServicoSupabase } from '@/features/estoque/catalogo/services/produtosDoServicoRepositorio'
import type { DadosProdutoDoServico } from '@/features/estoque/catalogo/domain/produto'

const repositorio = produtosDoServicoSupabase

export const chavesProdutosDoServico = {
  todas: ['servico-produtos'] as const,
  doServico: (servicoId: string) => ['servico-produtos', servicoId] as const,
}

export function useProdutosDoServico(servicoId: string) {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chavesProdutosDoServico.doServico(servicoId),
    queryFn: () => repositorio.listar(lavaJatoId, servicoId),
  })
}

function useInvalidar(servicoId: string) {
  const queryClient = useQueryClient()
  return () =>
    queryClient.invalidateQueries({ queryKey: chavesProdutosDoServico.doServico(servicoId) })
}

/** Cria o vínculo ou, se `editando`, altera só a quantidade (o produto faz parte da chave). */
export function useSalvarProdutoDoServico(servicoId: string) {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidar(servicoId)
  return useMutation({
    mutationFn: ({ dados, editando }: { dados: DadosProdutoDoServico; editando: boolean }) =>
      editando
        ? repositorio.alterarQuantidade(servicoId, dados.produtoId, dados.quantidade)
        : repositorio.vincular(lavaJatoId, servicoId, dados.produtoId, dados.quantidade),
    onSuccess: invalidar,
  })
}

export function useDesvincularProduto(servicoId: string) {
  const invalidar = useInvalidar(servicoId)
  return useMutation({
    mutationFn: (produtoId: string) => repositorio.desvincular(servicoId, produtoId),
    onSuccess: invalidar,
  })
}
