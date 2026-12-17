import { mesmoDia } from '@/shared/utils/datas'
import type { AgendamentoDetalhado } from '@/features/agendamentos/domain/agendamento'

export interface AvisosDoDia {
  /** Prontos esperando o cliente retirar (mais antigo primeiro). */
  prontos: AgendamentoDetalhado[]
  /** Ainda não começaram hoje (por horário). */
  aguardando: AgendamentoDetalhado[]
  total: number
}

/** O que pede atenção hoje: carros prontos para entregar e carros aguardando. */
export function avisosDoDia(agendamentos: AgendamentoDetalhado[], hoje: Date): AvisosDoDia {
  const doDia = agendamentos.filter((a) => mesmoDia(new Date(a.inicio), hoje))
  const porInicio = (x: AgendamentoDetalhado, y: AgendamentoDetalhado) =>
    x.inicio.localeCompare(y.inicio)
  const prontos = doDia
    .filter((a) => a.status === 'pronto')
    .sort((x, y) => (x.pronto_em ?? x.inicio).localeCompare(y.pronto_em ?? y.inicio))
  const aguardando = doDia.filter((a) => a.status === 'aguardando').sort(porInicio)
  return { prontos, aguardando, total: prontos.length + aguardando.length }
}
