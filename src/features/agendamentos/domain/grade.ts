import { formatarDiaMes, inicioDoDia, mesmoDia, somarDias } from '@/shared/utils/datas'

/** AgendaGrid: cada linha é 1 hora e mede 56 px. */
export const PX_POR_HORA = 56
/** Respiro do bloco dentro da célula (o DS usa 4 px em cima e embaixo). */
export const RESPIRO_PX = 4
const ALTURA_MINIMA_PX = 24

export const FAIXA_PADRAO = { horaInicial: 7, horaFinal: 19 } as const

export interface FaixaDeHoras {
  /** Primeira linha (hora cheia). */
  horaInicial: number
  /** Última linha (hora cheia), inclusive. */
  horaFinal: number
}

interface ItemNoTempo {
  id: string
  inicio: string
  duracao_minutos: number
}

const minutosDoDia = (d: Date) => d.getHours() * 60 + d.getMinutes()

/** As 7 datas (meia-noite) a partir da segunda-feira. */
export function diasDaSemana(inicioSemana: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => somarDias(inicioDoDia(inicioSemana), i))
}

/** "14 – 20 dez" ou, virando o mês, "28 dez – 3 jan". */
export function rotuloDaSemana(inicioSemana: Date): string {
  const fim = somarDias(inicioSemana, 6)
  if (fim.getMonth() === inicioSemana.getMonth())
    return `${inicioSemana.getDate()} – ${formatarDiaMes(fim)}`
  return `${formatarDiaMes(inicioSemana)} – ${formatarDiaMes(fim)}`
}

/** "09:00" para o rótulo da linha. */
export const rotuloDaHora = (hora: number) => `${String(hora).padStart(2, '0')}:00`

/** Horas exibidas: a faixa padrão, esticada para caber todos os agendamentos da semana. */
export function faixaDeHoras(
  itens: ItemNoTempo[],
  padrao: FaixaDeHoras = FAIXA_PADRAO,
): FaixaDeHoras {
  let { horaInicial, horaFinal } = padrao
  for (const item of itens) {
    const inicio = new Date(item.inicio)
    const fimEmMinutos = Math.min(minutosDoDia(inicio) + item.duracao_minutos, 24 * 60)
    horaInicial = Math.min(horaInicial, inicio.getHours())
    // Termina às 11:00 em ponto → a última linha necessária é a das 10:00.
    horaFinal = Math.max(horaFinal, Math.ceil(fimEmMinutos / 60) - 1)
  }
  return { horaInicial, horaFinal: Math.min(Math.max(horaFinal, horaInicial), 23) }
}

export function horasDaFaixa(faixa: FaixaDeHoras): number[] {
  return Array.from(
    { length: faixa.horaFinal - faixa.horaInicial + 1 },
    (_, i) => faixa.horaInicial + i,
  )
}

export interface PosicaoNaGrade {
  /** Índice da linha (hora) em que o bloco começa. */
  linha: number
  /** Deslocamento, em px, dentro da célula dessa hora. */
  topo: number
  /** Altura proporcional à duração (56 px = 1 h), menos o respiro. */
  altura: number
}

export function posicaoNaGrade(
  inicio: Date,
  duracaoMinutos: number,
  horaInicial: number,
): PosicaoNaGrade {
  return {
    linha: inicio.getHours() - horaInicial,
    topo: RESPIRO_PX + (inicio.getMinutes() / 60) * PX_POR_HORA,
    altura: Math.max((duracaoMinutos / 60) * PX_POR_HORA - 2 * RESPIRO_PX, ALTURA_MINIMA_PX),
  }
}

/** Linha "agora": só aparece se o horário atual estiver dentro da faixa exibida. */
export function posicaoDoAgora(
  agora: Date,
  faixa: FaixaDeHoras,
): { linha: number; topo: number } | null {
  const hora = agora.getHours()
  if (hora < faixa.horaInicial || hora > faixa.horaFinal) return null
  return { linha: hora - faixa.horaInicial, topo: (agora.getMinutes() / 60) * PX_POR_HORA }
}

/** Distribui itens de um dia por data: índice 0 = segunda. Itens fora da semana ficam de fora. */
export function agruparPorDia<T extends { inicio: string }>(itens: T[], inicioSemana: Date): T[][] {
  const dias = diasDaSemana(inicioSemana)
  const grupos: T[][] = dias.map(() => [])
  for (const item of itens) {
    const inicio = new Date(item.inicio)
    const indice = dias.findIndex((dia) => mesmoDia(dia, inicio))
    if (indice >= 0) grupos[indice]!.push(item)
  }
  for (const grupo of grupos)
    grupo.sort((a, b) => new Date(a.inicio).getTime() - new Date(b.inicio).getTime())
  return grupos
}

export interface Raia {
  /** Raia ocupada pelo bloco (0 = mais à esquerda). */
  indice: number
  /** Quantas raias o grupo de blocos sobrepostos usa. */
  total: number
}

/**
 * Vários boxes atendem ao mesmo tempo: blocos que se sobrepõem dividem a largura da coluna.
 * Algoritmo guloso por início; cada grupo conectado de sobreposições compartilha o total de raias.
 */
export function distribuirEmRaias(itens: ItemNoTempo[]): Map<string, Raia> {
  const ordenados = [...itens]
    .map((i) => {
      const inicio = new Date(i.inicio).getTime()
      return { id: i.id, inicio, fim: inicio + i.duracao_minutos * 60_000 }
    })
    .sort((a, b) => a.inicio - b.inicio || b.fim - a.fim)

  const resultado = new Map<string, Raia>()
  let grupo: string[] = []
  let fimDasRaias: number[] = []
  let fimDoGrupo = -Infinity

  const fecharGrupo = () => {
    for (const id of grupo) resultado.get(id)!.total = fimDasRaias.length
    grupo = []
    fimDasRaias = []
  }

  for (const item of ordenados) {
    if (item.inicio >= fimDoGrupo) fecharGrupo()
    let indice = fimDasRaias.findIndex((fim) => fim <= item.inicio)
    if (indice === -1) {
      indice = fimDasRaias.length
      fimDasRaias.push(item.fim)
    } else {
      fimDasRaias[indice] = item.fim
    }
    resultado.set(item.id, { indice, total: 1 })
    grupo.push(item.id)
    fimDoGrupo = Math.max(fimDoGrupo, item.fim)
  }
  fecharGrupo()
  return resultado
}
