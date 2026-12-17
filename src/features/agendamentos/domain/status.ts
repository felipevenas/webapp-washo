import type { StatusAgendamento } from '@/shared/api/database.types'

/** Fluxo da lavagem: cada ação primária avança exatamente um passo. */
const PROXIMO: Partial<Record<StatusAgendamento, StatusAgendamento>> = {
  aguardando: 'em_lavagem',
  em_lavagem: 'finalizacao',
  finalizacao: 'pronto',
}

const ROTULO_DA_ACAO: Partial<Record<StatusAgendamento, string>> = {
  aguardando: 'Iniciar',
  em_lavagem: 'Finalizar',
  finalizacao: 'Concluir',
}

/** Próximo status do fluxo, ou null quando não há passo seguinte (pronto/cancelado). */
export function proximoStatus(status: StatusAgendamento): StatusAgendamento | null {
  return PROXIMO[status] ?? null
}

/** Rótulo do botão primário da gaveta de detalhes, ou null quando não há o que avançar. */
export function rotuloDaAcao(status: StatusAgendamento): string | null {
  return ROTULO_DA_ACAO[status] ?? null
}

/** Só dá para cancelar o que ainda não terminou. */
export function podeCancelar(status: StatusAgendamento): boolean {
  return status !== 'pronto' && status !== 'cancelado'
}
