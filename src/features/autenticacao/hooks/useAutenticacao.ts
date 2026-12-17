import { useMutation } from '@tanstack/react-query'
import { cadastrar, entrar, sair } from '@/features/autenticacao/services/autenticacaoService'

export const useEntrar = () => useMutation({ mutationFn: entrar })
export const useCadastrar = () => useMutation({ mutationFn: cadastrar })
export const useSair = () => useMutation({ mutationFn: sair })
