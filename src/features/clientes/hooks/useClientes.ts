import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { clientesSupabase } from '@/features/clientes/services/clientesRepositorio'
import type { DadosCliente } from '@/features/clientes/domain/cliente'

const repositorio = clientesSupabase

export const chavesClientes = {
  todas: ['clientes'] as const,
  lista: (lavaJatoId: string, busca: string) => ['clientes', lavaJatoId, busca] as const,
  detalhe: (id: string) => ['clientes', 'detalhe', id] as const,
}

export function useClientes(busca: string) {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chavesClientes.lista(lavaJatoId, busca),
    queryFn: () => repositorio.listar(lavaJatoId, busca),
    placeholderData: keepPreviousData,
  })
}

/** Um cliente pelo id (ex.: aberto a partir da busca global). */
export function useCliente(id: string | null) {
  return useQuery({
    queryKey: chavesClientes.detalhe(id ?? ''),
    queryFn: () => repositorio.obter(id!),
    enabled: Boolean(id),
  })
}

function useInvalidarClientes() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: chavesClientes.todas })
}

export function useCriarCliente() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarClientes()
  return useMutation({
    mutationFn: (d: DadosCliente) => repositorio.criar(lavaJatoId, d),
    onSuccess: invalidar,
  })
}

export function useAtualizarCliente() {
  const invalidar = useInvalidarClientes()
  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: DadosCliente }) =>
      repositorio.atualizar(id, dados),
    onSuccess: invalidar,
  })
}

export function useExcluirCliente() {
  const invalidar = useInvalidarClientes()
  return useMutation({ mutationFn: (id: string) => repositorio.excluir(id), onSuccess: invalidar })
}
