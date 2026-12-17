import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { somarDias } from '@/shared/utils/datas'
import type { StatusAgendamento } from '@/shared/api/database.types'
import { agendamentosSupabase } from '@/features/agendamentos/services/agendamentosRepositorio'
import {
  agendamentoParaBanco,
  type DadosAgendamento,
} from '@/features/agendamentos/domain/agendamento'

const repositorio = agendamentosSupabase

export const chavesAgendamentos = {
  todas: ['agendamentos'] as const,
  semana: (lavaJatoId: string, inicioSemana: Date) =>
    ['agendamentos', lavaJatoId, 'semana', inicioSemana.toISOString()] as const,
}

export function useAgendamentosDaSemana(inicioSemana: Date) {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chavesAgendamentos.semana(lavaJatoId, inicioSemana),
    queryFn: () => repositorio.listarPeriodo(lavaJatoId, inicioSemana, somarDias(inicioSemana, 7)),
    placeholderData: keepPreviousData,
  })
}

function useInvalidarAgendamentos() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: chavesAgendamentos.todas })
}

export function useCriarAgendamento() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarAgendamentos()
  return useMutation({
    mutationFn: (dados: DadosAgendamento) =>
      repositorio.criar(lavaJatoId, agendamentoParaBanco(dados)),
    onSuccess: invalidar,
  })
}

export function useAtualizarAgendamento() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarAgendamentos()
  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: DadosAgendamento }) =>
      repositorio.atualizar(lavaJatoId, id, agendamentoParaBanco(dados)),
    onSuccess: invalidar,
  })
}

export function useMudarStatus() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarAgendamentos()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: StatusAgendamento }) =>
      repositorio.mudarStatus(lavaJatoId, id, status),
    onSuccess: invalidar,
  })
}

export function useDefinirBox() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarAgendamentos()
  return useMutation({
    mutationFn: ({ id, boxId }: { id: string; boxId: string | null }) =>
      repositorio.definirBox(lavaJatoId, id, boxId),
    onSuccess: invalidar,
  })
}

export function useExcluirAgendamento() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarAgendamentos()
  return useMutation({
    mutationFn: (id: string) => repositorio.excluir(lavaJatoId, id),
    onSuccess: invalidar,
  })
}
