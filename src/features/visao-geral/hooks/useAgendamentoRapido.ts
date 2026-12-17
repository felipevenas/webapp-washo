import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import {
  agendamentoRapidoSupabase,
  type AgendamentoRapidoRepositorio,
} from '@/features/visao-geral/services/agendamentoRapidoRepositorio'
import type { DadosAgendamentoRapido } from '@/features/visao-geral/domain/agendamentoRapido'

const repositorio: AgendamentoRapidoRepositorio = agendamentoRapidoSupabase

export function useOpcoesAgendamentoRapido() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: ['agendamentos', lavaJatoId, 'visao-geral', 'agendamento-rapido', 'opcoes'],
    queryFn: () => repositorio.listarOpcoes(lavaJatoId),
  })
}

export function useCriarAgendamentoRapido() {
  const lavaJatoId = useLavaJatoId()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dados: DadosAgendamentoRapido) => repositorio.criar(dados),
    onSuccess: (resposta) => {
      if (!resposta.ok) return
      // Prefixos cobrem lista/detalhe de clientes e veículos, agenda, operação e check-in.
      void queryClient.invalidateQueries({ queryKey: ['agendamentos'] })
      void queryClient.invalidateQueries({ queryKey: ['clientes'] })
      void queryClient.invalidateQueries({ queryKey: ['veiculos'] })
      void queryClient.invalidateQueries({ queryKey: ['operacao', lavaJatoId] })
      void queryClient.invalidateQueries({ queryKey: ['checkin', lavaJatoId] })
    },
  })
}
