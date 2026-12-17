import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import type { StatusAgendamento } from '@/shared/api/database.types'
import {
  operacaoSupabase,
  type OperacaoRepositorio,
} from '@/features/operacao/services/operacaoRepositorio'

const repositorio: OperacaoRepositorio = operacaoSupabase

const chave = (lavaJatoId: string, ...partes: string[]) => ['operacao', lavaJatoId, ...partes]

function useInvalidarOperacao() {
  const queryClient = useQueryClient()
  const lavaJatoId = useLavaJatoId()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['operacao', lavaJatoId] })
    void queryClient.invalidateQueries({ queryKey: ['agendamentos'] })
  }
}

export function useAtendimentosDaOperacao() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave(lavaJatoId, 'atendimentos'),
    queryFn: () => repositorio.listar(lavaJatoId),
    refetchInterval: 20_000,
  })
}

export function useBoxesDaOperacao() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave(lavaJatoId, 'boxes'),
    queryFn: () => repositorio.listarBoxes(lavaJatoId),
  })
}

export function useMudarStatusDaOperacao() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarOperacao()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: StatusAgendamento }) =>
      repositorio.mudarStatus(lavaJatoId, id, status),
    onSuccess: invalidar,
  })
}

export function useDefinirBoxDaOperacao() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarOperacao()
  return useMutation({
    mutationFn: ({ id, boxId }: { id: string; boxId: string | null }) =>
      repositorio.definirBox(lavaJatoId, id, boxId),
    onSuccess: invalidar,
  })
}
