import type { StatusAgendamento } from '@/shared/api/database.types'
import { montarUrlPublica } from '@/shared/utils/appUrl'
import { linkDoWhatsApp, primeiroNome } from '@/shared/utils/whatsapp'

/** Colunas do quadro: o fluxo físico do pátio. Cancelado fica num filtro, não em coluna. */
export type StatusOperacao = Exclude<StatusAgendamento, 'cancelado'>

export const COLUNAS_OPERACAO: readonly { status: StatusOperacao; titulo: string }[] = [
  { status: 'aguardando', titulo: 'Aguardando' },
  { status: 'em_lavagem', titulo: 'Em lavagem' },
  { status: 'finalizacao', titulo: 'Finalização' },
  { status: 'pronto', titulo: 'Pronto' },
]

export interface AtendimentoOperacao {
  id: string
  status: StatusAgendamento
  inicio: string
  duracao_minutos: number
  preco_centavos: number
  criado_em: string
  em_lavagem_em: string | null
  finalizacao_em: string | null
  pronto_em: string | null
  cancelado_em: string | null
  box_id: string | null
  box_nome: string | null
  cliente_nome: string | null
  cliente_telefone: string | null
  veiculo_placa: string | null
  veiculo_modelo: string | null
  veiculo_cor: string | null
  servico_nome: string | null
  funcionario_nome: string | null
  token_acompanhamento: string
  link_expira_em: string | null
}

const PROXIMO: Partial<Record<StatusAgendamento, StatusAgendamento>> = {
  aguardando: 'em_lavagem',
  em_lavagem: 'finalizacao',
  finalizacao: 'pronto',
}

const ROTULO_DA_ACAO: Partial<Record<StatusAgendamento, string>> = {
  aguardando: 'Iniciar lavagem',
  em_lavagem: 'Mover para Finalização',
  finalizacao: 'Marcar como pronto',
}

export function proximoStatus(status: StatusAgendamento): StatusAgendamento | null {
  return PROXIMO[status] ?? null
}

export function rotuloDaAcao(status: StatusAgendamento): string | null {
  return ROTULO_DA_ACAO[status] ?? null
}

export function podeCancelar(status: StatusAgendamento): boolean {
  return status !== 'pronto' && status !== 'cancelado'
}

/** O quadro permite arrastar o card para qualquer outra coluna (inclusive voltar etapa). */
export function podeMoverPara(item: AtendimentoOperacao, destino: StatusOperacao): boolean {
  return destino !== item.status
}

/** Todas as colunas de destino diferentes da atual, para o menu acessível do card. */
export function destinosPossiveis(
  item: Pick<AtendimentoOperacao, 'status'>,
): { status: StatusOperacao; titulo: string }[] {
  return COLUNAS_OPERACAO.filter((c) => c.status !== item.status)
}

export function linkAcompanhamentoDoAtendimento(
  item: Pick<AtendimentoOperacao, 'token_acompanhamento'>,
  origem: string,
): string {
  return montarUrlPublica(
    `/acompanhar/${encodeURIComponent(item.token_acompanhamento)}`,
    origem,
  )
}

/** Link do WhatsApp com a mensagem pronta e o link público de acompanhamento do veículo. */
export function whatsappDoAtendimento(
  item: Pick<
    AtendimentoOperacao,
    'token_acompanhamento' | 'cliente_nome' | 'cliente_telefone' | 'veiculo_modelo' | 'veiculo_placa'
  >,
  origem: string,
): string {
  const carro = item.veiculo_modelo
    ? `${item.veiculo_modelo}${item.veiculo_placa ? ` (${item.veiculo_placa})` : ''}`
    : 'seu veículo'
  const saudacao = item.cliente_nome ? `Oi, ${primeiroNome(item.cliente_nome)}!` : 'Oi!'
  return linkDoWhatsApp(
    item.cliente_telefone,
    `${saudacao} Acompanhe a lavagem de ${carro} por este link: ${linkAcompanhamentoDoAtendimento(item, origem)}`,
  )
}

/** O link público de acompanhamento ainda está válido? */
export function acompanhamentoAtivo(
  item: Pick<AtendimentoOperacao, 'token_acompanhamento' | 'link_expira_em'>,
  agora: Date,
): boolean {
  if (!item.token_acompanhamento) return false
  if (!item.link_expira_em) return true
  return Date.parse(item.link_expira_em) > agora.getTime()
}

export function tituloDoStatus(status: StatusAgendamento): string {
  return (
    COLUNAS_OPERACAO.find((c) => c.status === status)?.titulo ??
    (status === 'cancelado' ? 'Cancelado' : status)
  )
}

export function agruparPorStatus(
  itens: AtendimentoOperacao[],
): Record<StatusOperacao, AtendimentoOperacao[]> {
  const grupos: Record<StatusOperacao, AtendimentoOperacao[]> = {
    aguardando: [],
    em_lavagem: [],
    finalizacao: [],
    pronto: [],
  }
  for (const item of itens) {
    if (item.status !== 'cancelado') grupos[item.status].push(item)
  }
  for (const lista of Object.values(grupos)) {
    lista.sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio))
  }
  return grupos
}

function horarioBaseDoStatus(item: AtendimentoOperacao): string {
  switch (item.status) {
    case 'em_lavagem':
      return item.em_lavagem_em ?? item.criado_em
    case 'finalizacao':
      return item.finalizacao_em ?? item.em_lavagem_em ?? item.criado_em
    case 'pronto':
      return item.pronto_em ?? item.finalizacao_em ?? item.criado_em
    case 'cancelado':
      return item.cancelado_em ?? item.criado_em
    default:
      return item.criado_em
  }
}

export function tempoNoStatusMs(item: AtendimentoOperacao, agora: Date): number {
  const base = Date.parse(horarioBaseDoStatus(item))
  if (!Number.isFinite(base)) return 0
  return Math.max(0, agora.getTime() - base)
}

/** "00:18:42" (ou mais de 24 h, sem estourar). */
export function formatarCronometro(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const horas = Math.floor(total / 3600)
  const minutos = Math.floor((total % 3600) / 60)
  const segundos = total % 60
  const dois = (n: number) => String(n).padStart(2, '0')
  return `${dois(horas)}:${dois(minutos)}:${dois(segundos)}`
}

/** Progresso visual do atendimento: 0–100, 100 em Pronto. */
export function progressoDoAtendimento(item: AtendimentoOperacao, agora: Date): number {
  if (item.status === 'pronto') return 100
  if (item.status === 'cancelado' || item.status === 'aguardando') return 0
  const base = Date.parse(item.em_lavagem_em ?? item.inicio)
  if (!Number.isFinite(base)) return 0
  const total = Math.max(1, item.duracao_minutos * 60_000)
  const decorrido = Math.max(0, agora.getTime() - base)
  return Math.min(100, Math.round((decorrido / total) * 100))
}

/** Minutos além do tempo estimado do serviço (0 quando dentro do prazo). */
export function atrasoEmMinutos(item: AtendimentoOperacao, agora: Date): number {
  if (item.status !== 'em_lavagem' && item.status !== 'finalizacao') return 0
  const base = Date.parse(item.em_lavagem_em ?? item.inicio)
  if (!Number.isFinite(base)) return 0
  const excedente = agora.getTime() - (base + item.duracao_minutos * 60_000)
  if (excedente < 60_000) return 0
  return Math.floor(excedente / 60_000)
}

/** Horário previsto de fim (início + duração). */
export function fimPrevistoDoAtendimento(
  item: Pick<AtendimentoOperacao, 'inicio' | 'duracao_minutos'>,
): Date {
  return new Date(Date.parse(item.inicio) + item.duracao_minutos * 60_000)
}
