import { useQuery } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { opcoesSupabase } from '@/features/agendamentos/services/opcoesRepositorio'

const repositorio = opcoesSupabase

const chave = (tipo: string, lavaJatoId: string) =>
  ['agendamentos', 'opcoes', tipo, lavaJatoId] as const

/** Clientes com os veículos de cada um (o select de veículo depende do cliente). */
export function useOpcoesClientes() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave('clientes', lavaJatoId),
    queryFn: () => repositorio.clientes(lavaJatoId),
  })
}

export function useOpcoesServicos() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave('servicos', lavaJatoId),
    queryFn: () => repositorio.servicos(lavaJatoId),
  })
}

export function useOpcoesFuncionarios() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave('funcionarios', lavaJatoId),
    queryFn: () => repositorio.funcionarios(lavaJatoId),
  })
}

export function useOpcoesBoxes() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave('boxes', lavaJatoId),
    queryFn: () => repositorio.boxes(lavaJatoId),
  })
}
