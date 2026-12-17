import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CHAVE_LAVA_JATO } from '@/shared/contexts/SessaoContext'
import type { DadosCadastro } from '@/features/autenticacao/domain/credenciais'
import {
  cadastrar,
  cadastrarConvite,
  entrar,
  redefinirSenha,
  sair,
  solicitarRecuperacaoSenha,
  temSessaoAtiva,
} from '@/features/autenticacao/services/autenticacaoService'

export const useEntrar = () => useMutation({ mutationFn: entrar })

/**
 * A sessão nasce antes de a RPC criar o lava-jato (e a rota pública redireciona o componente).
 * Por isso o cache é atualizado dentro do `mutationFn`, que continua rodando mesmo após desmontar.
 */
export const useCadastrar = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (dados: DadosCadastro) => {
      const resultado = await cadastrar(dados)
      if (resultado.entrou && resultado.usuarioId && resultado.lavaJato) {
        await queryClient.cancelQueries({ queryKey: CHAVE_LAVA_JATO })
        queryClient.setQueryData([...CHAVE_LAVA_JATO, resultado.usuarioId], {
          lavaJato: resultado.lavaJato,
          papel: 'dono' as const,
        })
      }
      return resultado
    },
  })
}
export const useCadastrarConvite = () => useMutation({ mutationFn: cadastrarConvite })
export const useSair = () => useMutation({ mutationFn: sair })
export const useSolicitarRecuperacaoSenha = () =>
  useMutation({ mutationFn: solicitarRecuperacaoSenha })
export const useRedefinirSenha = () => useMutation({ mutationFn: redefinirSenha })

/** Confere se o link de recuperação abriu uma sessão válida. */
export const useSessaoDeRecuperacao = () =>
  useQuery({
    queryKey: ['autenticacao', 'sessao-de-recuperacao'],
    queryFn: temSessaoAtiva,
    retry: false,
    staleTime: 0,
  })
