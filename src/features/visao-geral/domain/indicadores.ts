import type { StatusAgendamento } from '@/shared/api/database.types'
import { inicioDoDia, mesmoDia, somarDias } from '@/shared/utils/datas'

export type Periodo = 'hoje' | '7d' | '30d'

export const OPCOES_DE_PERIODO: { valor: Periodo; rotulo: string }[] = [
  { valor: 'hoje', rotulo: 'Hoje' },
  { valor: '7d', rotulo: '7 dias' },
  { valor: '30d', rotulo: '30 dias' },
]

const DIAS_DO_PERIODO: Record<Periodo, number> = { hoje: 1, '7d': 7, '30d': 30 }

/** Texto da comparação: "vs. ontem", "vs. 7 dias anteriores". */
export const COMPARACAO: Record<Periodo, string> = {
  hoje: 'vs. ontem',
  '7d': 'vs. 7 dias anteriores',
  '30d': 'vs. 30 dias anteriores',
}

export interface Janela {
  de: Date
  ate: Date
}

/** Período atual (termina no fim de hoje) e o período anterior de mesmo tamanho. */
export function janelasDoPeriodo(
  periodo: Periodo,
  agora: Date,
): { atual: Janela; anterior: Janela } {
  const dias = DIAS_DO_PERIODO[periodo]
  const ate = inicioDoDia(somarDias(agora, 1))
  const de = somarDias(ate, -dias)
  return { atual: { de, ate }, anterior: { de: somarDias(de, -dias), ate: de } }
}

/** O mínimo de cada agendamento para os indicadores. */
export interface AgendamentoResumo {
  id: string
  inicio: string
  status: StatusAgendamento
  preco_centavos: number
  duracao_minutos?: number
  box_id?: string | null
  em_lavagem_em: string | null
  pronto_em: string | null
  servico: { id: string; nome: string } | null
  funcionario: { id: string; nome: string } | null
  veiculo?: { placa: string; modelo: string; cor: string | null } | null
}

export interface BoxResumo {
  id: string
  nome: string
  ordem: number
}

export interface ResumoDoDia {
  faturamentoCentavos: number
  veiculosAtendidos: number
  ticketMedioCentavos: number | null
  boxesOcupados: number
  boxesAtivos: number
  boxesLivres: number
}

/** Os quatro KPIs padrão da Visão geral e a ocupação dos boxes agora. */
export function resumoDoDia(
  lista: AgendamentoResumo[],
  boxes: BoxResumo[],
  agora: Date,
): ResumoDoDia {
  const hoje = lista.filter(
    (a) => a.status !== 'cancelado' && mesmoDia(new Date(a.inicio), agora),
  )
  const prontos = hoje.filter((a) => a.status === 'pronto')
  const faturamento = prontos.reduce((s, a) => s + a.preco_centavos, 0)
  const ocupados = boxes.filter((b) =>
    hoje.some(
      (a) =>
        a.box_id === b.id && (a.status === 'em_lavagem' || a.status === 'finalizacao'),
    ),
  ).length
  return {
    faturamentoCentavos: faturamento,
    veiculosAtendidos: prontos.length,
    ticketMedioCentavos: prontos.length ? Math.round(faturamento / prontos.length) : null,
    boxesOcupados: ocupados,
    boxesAtivos: boxes.length,
    boxesLivres: Math.max(0, boxes.length - ocupados),
  }
}

/** Atendimento que está ocupando o box (Em lavagem ou Finalização). */
export function atendimentoAtivoNoBox(
  lista: AgendamentoResumo[],
  boxId: string,
): AgendamentoResumo | null {
  return (
    lista.find(
      (a) =>
        a.box_id === boxId && (a.status === 'em_lavagem' || a.status === 'finalizacao'),
    ) ?? null
  )
}

/** Progresso do tanque do box (0–100) pelo tempo decorrido da lavagem. */
export function progressoDoBox(item: AgendamentoResumo, agora: Date): number {
  if (item.status !== 'em_lavagem' && item.status !== 'finalizacao') return 0
  const base = Date.parse(item.em_lavagem_em ?? item.inicio)
  if (!Number.isFinite(base)) return 0
  const total = Math.max(1, (item.duracao_minutos ?? 60) * 60_000)
  return Math.min(100, Math.max(0, Math.round(((agora.getTime() - base) / total) * 100)))
}

export interface UltimoAtendimento {
  id: string
  inicio: string
  status: StatusAgendamento
  preco_centavos: number
  cliente_nome: string | null
  veiculo_placa: string | null
  veiculo_modelo: string | null
  servico_nome: string | null
}

export function dentroDa(janela: Janela) {
  return (a: AgendamentoResumo) => {
    const t = new Date(a.inicio).getTime()
    return t >= janela.de.getTime() && t < janela.ate.getTime()
  }
}

const ATIVOS: StatusAgendamento[] = ['aguardando', 'em_lavagem', 'finalizacao']

export interface ResumoDoPeriodo {
  total: number
  concluidas: number
  faturamentoCentavos: number
  ticketMedioCentavos: number | null
  cancelados: number
  /** 0–1, ou null sem agendamentos. */
  taxaDeCancelamento: number | null
  /** Do início da lavagem até "Pronto", em minutos. */
  tempoMedioMinutos: number | null
}

/** Faturamento conta só lavagens concluídas (status Pronto). */
export function resumoDoPeriodo(lista: AgendamentoResumo[]): ResumoDoPeriodo {
  const prontos = lista.filter((a) => a.status === 'pronto')
  const faturamento = prontos.reduce((s, a) => s + a.preco_centavos, 0)
  const cancelados = lista.filter((a) => a.status === 'cancelado').length
  const duracoes = prontos
    .filter((a) => a.em_lavagem_em && a.pronto_em)
    .map((a) => (new Date(a.pronto_em!).getTime() - new Date(a.em_lavagem_em!).getTime()) / 60_000)
    .filter((m) => m >= 0)
  return {
    total: lista.length,
    concluidas: prontos.length,
    faturamentoCentavos: faturamento,
    ticketMedioCentavos: prontos.length ? Math.round(faturamento / prontos.length) : null,
    cancelados,
    taxaDeCancelamento: lista.length ? cancelados / lista.length : null,
    tempoMedioMinutos: duracoes.length
      ? Math.round(duracoes.reduce((s, m) => s + m, 0) / duracoes.length)
      : null,
  }
}

/** Variação percentual (0.12 = +12%). Null quando não há base de comparação. */
export function variacao(atual: number | null, anterior: number | null): number | null {
  if (atual === null || anterior === null || anterior === 0) return null
  return (atual - anterior) / anterior
}

export interface PatioAgora {
  agendadosHoje: number
  aguardando: number
  emLavagem: number
  finalizacao: number
  prontos: number
  /** Agendamentos ainda não concluídos, de hoje em diante. */
  ativos: number
}

/** Retrato do pátio de hoje (cancelados não contam). */
export function patioAgora(lista: AgendamentoResumo[], agora: Date): PatioAgora {
  const deHoje = lista.filter(
    (a) => a.status !== 'cancelado' && mesmoDia(new Date(a.inicio), agora),
  )
  const conta = (s: StatusAgendamento) => deHoje.filter((a) => a.status === s).length
  const hojeCedo = inicioDoDia(agora).getTime()
  return {
    agendadosHoje: deHoje.length,
    aguardando: conta('aguardando'),
    emLavagem: conta('em_lavagem'),
    finalizacao: conta('finalizacao'),
    prontos: conta('pronto'),
    ativos: lista.filter(
      (a) => ATIVOS.includes(a.status) && new Date(a.inicio).getTime() >= hojeCedo,
    ).length,
  }
}

export interface Ponto {
  chave: string
  rotulo: string
  /** Rótulo longo, para a dica e a tabela. */
  rotuloCompleto: string
  faturamentoCentavos: number
  concluidas: number
}

const DIA_SEMANA = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
const DIA_MES = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
const DATA_LONGA = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
})

/**
 * Série do período: por hora em "Hoje" (das 7h às 20h, ampliando se houver movimento fora),
 * por dia nos demais. Todos os buckets aparecem, mesmo vazios.
 */
export function serieDoPeriodo(
  lista: AgendamentoResumo[],
  janela: Janela,
  periodo: Periodo,
): Ponto[] {
  const prontos = lista.filter((a) => a.status === 'pronto')
  if (periodo === 'hoje') {
    const horas = prontos.map((a) => new Date(a.inicio).getHours())
    const de = Math.min(7, ...horas)
    const ate = Math.max(20, ...horas)
    return Array.from({ length: ate - de + 1 }, (_, i) => {
      const h = de + i
      const doBucket = prontos.filter((a) => new Date(a.inicio).getHours() === h)
      return {
        chave: String(h),
        rotulo: `${h}h`,
        rotuloCompleto: `${String(h).padStart(2, '0')}:00 às ${String(h).padStart(2, '0')}:59`,
        faturamentoCentavos: doBucket.reduce((s, a) => s + a.preco_centavos, 0),
        concluidas: doBucket.length,
      }
    })
  }
  const dias = Math.round((janela.ate.getTime() - janela.de.getTime()) / 86_400_000)
  return Array.from({ length: dias }, (_, i) => {
    const dia = somarDias(janela.de, i)
    const doBucket = prontos.filter((a) => mesmoDia(new Date(a.inicio), dia))
    return {
      chave: dia.toISOString(),
      rotulo: periodo === '7d' ? DIA_SEMANA.format(dia).replace('.', '') : DIA_MES.format(dia),
      rotuloCompleto: DATA_LONGA.format(dia),
      faturamentoCentavos: doBucket.reduce((s, a) => s + a.preco_centavos, 0),
      concluidas: doBucket.length,
    }
  })
}

export interface ItemDeRanking {
  id: string
  nome: string
  quantidade: number
  faturamentoCentavos: number
}

function agrupar(
  lista: AgendamentoResumo[],
  chave: (a: AgendamentoResumo) => { id: string; nome: string },
): ItemDeRanking[] {
  const mapa = new Map<string, ItemDeRanking>()
  for (const a of lista) {
    if (a.status !== 'pronto') continue
    const { id, nome } = chave(a)
    const item = mapa.get(id) ?? { id, nome, quantidade: 0, faturamentoCentavos: 0 }
    item.quantidade += 1
    item.faturamentoCentavos += a.preco_centavos
    mapa.set(id, item)
  }
  return [...mapa.values()].sort(
    (x, y) => y.quantidade - x.quantidade || y.faturamentoCentavos - x.faturamentoCentavos,
  )
}

/** Serviços mais feitos (concluídos) no período. */
export function rankingDeServicos(lista: AgendamentoResumo[], limite = 5): ItemDeRanking[] {
  return agrupar(lista, (a) => a.servico ?? { id: '-', nome: 'Serviço removido' }).slice(0, limite)
}

/** Lavagens concluídas por funcionário no período. */
export function desempenhoDaEquipe(lista: AgendamentoResumo[]): ItemDeRanking[] {
  return agrupar(lista, (a) => a.funcionario ?? { id: '-', nome: 'Sem funcionário definido' })
}

/** Quantos agendamentos do período estão em cada status. */
export function distribuicaoPorStatus(
  lista: AgendamentoResumo[],
): Record<StatusAgendamento, number> {
  const r: Record<StatusAgendamento, number> = {
    aguardando: 0,
    em_lavagem: 0,
    finalizacao: 0,
    pronto: 0,
    cancelado: 0,
  }
  for (const a of lista) r[a.status] += 1
  return r
}
