import type { StatusAgendamento } from '@/shared/api/database.types'

export const ROTULO_DO_STATUS: Record<StatusAgendamento, string> = {
  aguardando: 'Aguardando',
  em_lavagem: 'Em lavagem',
  finalizacao: 'Finalização',
  pronto: 'Pronto',
  cancelado: 'Cancelado',
}

const CLASSE_DO_STATUS: Record<StatusAgendamento, string> = {
  aguardando: 'ws-status--waiting',
  em_lavagem: 'ws-status--washing',
  finalizacao: 'ws-status--finishing',
  pronto: 'ws-status--ready',
  cancelado: 'ws-status--canceled',
}

/** Selo de status: texto, cor e forma próprios (nunca só a cor). */
export function StatusBadge({ status }: { status: StatusAgendamento }) {
  return <span className={`ws-status ${CLASSE_DO_STATUS[status]}`}>{ROTULO_DO_STATUS[status]}</span>
}
