import { z } from 'zod'
import type { StatusAgendamento } from '@/shared/api/database.types'
import { formatarHora } from '@/shared/utils/datas'

const dataOuNulo = z.string().nullable()

const esquemaDisponivel = z.object({
  disponivel: z.literal(true),
  status: z.enum(['aguardando', 'em_lavagem', 'finalizacao', 'pronto', 'cancelado']),
  inicio: z.string(),
  duracao_minutos: z.number(),
  agendado_em: z.string(),
  em_lavagem_em: dataOuNulo,
  finalizacao_em: dataOuNulo,
  pronto_em: dataOuNulo,
  expira_em: dataOuNulo,
  placa: z.string(),
  modelo: z.string(),
  servico: z.string(),
  lava_jato: z.string(),
  lava_jato_slug: z.string(),
})

const esquemaResposta = z.discriminatedUnion('disponivel', [
  esquemaDisponivel,
  z.object({ disponivel: z.literal(false) }),
])

/** Status que a tela pública mostra (cancelado é tratado como link indisponível). */
export type StatusVisivel = Exclude<StatusAgendamento, 'cancelado'>

export type Lavagem = Omit<z.infer<typeof esquemaDisponivel>, 'disponivel' | 'status'> & {
  status: StatusVisivel
}

export type Acompanhamento = { disponivel: true; lavagem: Lavagem } | { disponivel: false }

/** Valida o jsonb da RPC `acompanhar_lavagem`. Formato inesperado é erro, não "expirado". */
export function interpretarResposta(json: unknown): Acompanhamento {
  const r = esquemaResposta.parse(json)
  if (!r.disponivel || r.status === 'cancelado') return { disponivel: false }
  const { disponivel: _disponivel, status, ...resto } = r
  return { disponivel: true, lavagem: { ...resto, status } }
}

/** Polling leve enquanto a lavagem anda; parado quando fica pronta ou indisponível. */
export function deveAtualizar(a: Acompanhamento | undefined): boolean {
  return Boolean(a?.disponivel && a.lavagem.status !== 'pronto')
}

/** "Seu Civic está na lavagem": frase do cabeçalho, na língua do cliente. */
export function fraseDaLavagem(status: StatusVisivel, modelo: string): string {
  const carro = `Seu ${modelo}`
  switch (status) {
    case 'aguardando':
      return `${carro} está agendado`
    case 'em_lavagem':
      return `${carro} está na lavagem`
    case 'finalizacao':
      return `${carro} está na finalização`
    case 'pronto':
      return `${carro} está pronto para retirar`
  }
}

export type EstadoDaEtapa = 'feita' | 'atual' | 'pendente'

export interface Etapa {
  chave: 'chegada' | 'em_lavagem' | 'finalizacao' | 'pronto'
  titulo: string
  detalhe: string
  /** Horário real (mono) ou null para "—". */
  horario: string | null
  estado: EstadoDaEtapa
}

const ORDEM: StatusVisivel[] = ['aguardando', 'em_lavagem', 'finalizacao', 'pronto']

const horaDe = (iso: string | null) => (iso ? formatarHora(new Date(iso)) : null)

/**
 * Linha do tempo do WashTracker. Etapas anteriores ao status ficam feitas, a do status é a
 * atual; em "pronto" todas estão feitas e a última é a etapa corrente.
 */
export function etapasDaLavagem(l: Lavagem): Etapa[] {
  const posicao = ORDEM.indexOf(l.status)
  const estado = (indice: number): EstadoDaEtapa => {
    if (l.status === 'pronto') return 'feita'
    if (indice < posicao) return 'feita'
    return indice === posicao ? 'atual' : 'pendente'
  }
  const previsao = new Date(
    new Date(l.em_lavagem_em ?? l.inicio).getTime() + l.duracao_minutos * 60_000,
  )

  return [
    {
      chave: 'chegada',
      titulo: l.status === 'aguardando' ? 'Agendado' : 'Check-in feito',
      detalhe: l.status === 'aguardando' ? `${l.servico} · horário marcado` : l.servico,
      horario: horaDe(l.inicio),
      estado: estado(0),
    },
    {
      chave: 'em_lavagem',
      titulo: 'Em lavagem',
      detalhe:
        l.status === 'em_lavagem' ? `Previsão ${formatarHora(previsao)}` : 'Lavagem e limpeza',
      horario: horaDe(l.em_lavagem_em),
      estado: estado(1),
    },
    {
      chave: 'finalizacao',
      titulo: 'Finalização',
      detalhe: 'Secagem e acabamento',
      horario: horaDe(l.finalizacao_em),
      estado: estado(2),
    },
    {
      chave: 'pronto',
      titulo: 'Pronto para retirar',
      detalhe:
        l.status === 'pronto' ? `Pode buscar no ${l.lava_jato}` : 'Esta página se atualiza sozinha',
      horario: horaDe(l.pronto_em),
      estado: estado(3),
    },
  ]
}

/** Índice da etapa que recebe `aria-current="step"`. */
export function indiceDaEtapaAtual(status: StatusVisivel): number {
  return ORDEM.indexOf(status)
}
