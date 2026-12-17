import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { veiculosSupabase } from '@/features/clientes/services/veiculosRepositorio'
import { chavesClientes } from '@/features/clientes/hooks/useClientes'
import type { DadosVeiculo } from '@/features/clientes/domain/cliente'

const repositorio = veiculosSupabase

export const chavesVeiculos = {
  doCliente: (clienteId: string) => ['veiculos', clienteId] as const,
}

export function useVeiculosDoCliente(clienteId: string | undefined) {
  return useQuery({
    queryKey: chavesVeiculos.doCliente(clienteId ?? ''),
    queryFn: () => repositorio.listarDoCliente(clienteId!),
    enabled: Boolean(clienteId),
  })
}

function useInvalidar(clienteId: string) {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: chavesVeiculos.doCliente(clienteId) })
    void queryClient.invalidateQueries({ queryKey: chavesClientes.todas })
  }
}

export function useSalvarVeiculo(clienteId: string) {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidar(clienteId)
  return useMutation({
    mutationFn: ({ id, dados }: { id?: string; dados: DadosVeiculo }) =>
      id ? repositorio.atualizar(id, dados) : repositorio.criar(lavaJatoId, clienteId, dados),
    onSuccess: invalidar,
  })
}

export function useExcluirVeiculo(clienteId: string) {
  const invalidar = useInvalidar(clienteId)
  return useMutation({ mutationFn: (id: string) => repositorio.excluir(id), onSuccess: invalidar })
}
