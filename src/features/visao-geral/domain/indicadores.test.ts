import { describe, expect, it } from 'vitest'
import {
  desempenhoDaEquipe,
  distribuicaoPorStatus,
  janelasDoPeriodo,
  patioAgora,
  rankingDeServicos,
  resumoDoPeriodo,
  serieDoPeriodo,
  variacao,
  type AgendamentoResumo,
} from './indicadores'

const AGORA = new Date(2026, 11, 16, 14, 30)

function ag(p: Partial<Omit<AgendamentoResumo, 'inicio'>> & { inicio: Date }): AgendamentoResumo {
  return {
    id: Math.random().toString(36),
    status: 'pronto',
    preco_centavos: 10_000,
    em_lavagem_em: null,
    pronto_em: null,
    servico: { id: 's1', nome: 'Lavagem completa' },
    funcionario: { id: 'f1', nome: 'Carlos' },
    ...p,
    inicio: p.inicio.toISOString(),
  }
}

describe('janelasDoPeriodo', () => {
  it('7 dias terminam no fim de hoje e o anterior encosta no atual', () => {
    const { atual, anterior } = janelasDoPeriodo('7d', AGORA)
    expect(atual.ate).toEqual(new Date(2026, 11, 17))
    expect(atual.de).toEqual(new Date(2026, 11, 10))
    expect(anterior.ate).toEqual(atual.de)
    expect(anterior.de).toEqual(new Date(2026, 11, 3))
  })
})

describe('resumoDoPeriodo', () => {
  it('fatura só o que ficou pronto e calcula ticket, cancelamento e tempo médio', () => {
    const r = resumoDoPeriodo([
      ag({
        inicio: AGORA,
        preco_centavos: 8_000,
        em_lavagem_em: '2026-12-16T10:00:00Z',
        pronto_em: '2026-12-16T10:40:00Z',
      }),
      ag({
        inicio: AGORA,
        preco_centavos: 12_000,
        em_lavagem_em: '2026-12-16T11:00:00Z',
        pronto_em: '2026-12-16T12:00:00Z',
      }),
      ag({ inicio: AGORA, status: 'cancelado' }),
      ag({ inicio: AGORA, status: 'aguardando' }),
    ])
    expect(r).toMatchObject({
      total: 4,
      concluidas: 2,
      faturamentoCentavos: 20_000,
      ticketMedioCentavos: 10_000,
      cancelados: 1,
      taxaDeCancelamento: 0.25,
      tempoMedioMinutos: 50,
    })
  })
  it('sem dados devolve nulos, não zero dividido', () => {
    expect(resumoDoPeriodo([])).toMatchObject({
      ticketMedioCentavos: null,
      taxaDeCancelamento: null,
    })
  })
})

describe('variacao', () => {
  it('compara com o período anterior e ignora base zero', () => {
    expect(variacao(120, 100)).toBeCloseTo(0.2)
    expect(variacao(5, 0)).toBeNull()
    expect(variacao(null, 3)).toBeNull()
  })
})

describe('patioAgora', () => {
  it('conta o pátio de hoje sem cancelados e os ativos futuros', () => {
    const p = patioAgora(
      [
        ag({ inicio: AGORA, status: 'em_lavagem' }),
        ag({ inicio: AGORA, status: 'finalizacao' }),
        ag({ inicio: AGORA, status: 'aguardando' }),
        ag({ inicio: AGORA, status: 'pronto' }),
        ag({ inicio: AGORA, status: 'cancelado' }),
        ag({ inicio: new Date(2026, 11, 18, 9), status: 'aguardando' }),
        ag({ inicio: new Date(2026, 11, 15, 9), status: 'aguardando' }),
      ],
      AGORA,
    )
    expect(p).toEqual({
      agendadosHoje: 4,
      aguardando: 1,
      emLavagem: 1,
      finalizacao: 1,
      prontos: 1,
      ativos: 4,
    })
  })
})

describe('serieDoPeriodo', () => {
  it('tem um ponto por dia, inclusive vazios', () => {
    const { atual } = janelasDoPeriodo('7d', AGORA)
    const s = serieDoPeriodo(
      [ag({ inicio: AGORA }), ag({ inicio: AGORA, status: 'aguardando' })],
      atual,
      '7d',
    )
    expect(s).toHaveLength(7)
    expect(s.at(-1)).toMatchObject({ concluidas: 1, faturamentoCentavos: 10_000 })
    expect(s[0]!.concluidas).toBe(0)
  })
  it('em Hoje agrupa por hora, das 7h às 20h', () => {
    const { atual } = janelasDoPeriodo('hoje', AGORA)
    const s = serieDoPeriodo([ag({ inicio: AGORA })], atual, 'hoje')
    expect(s[0]!.rotulo).toBe('7h')
    expect(s.at(-1)!.rotulo).toBe('20h')
    expect(s.find((p) => p.rotulo === '14h')!.concluidas).toBe(1)
  })
})

describe('rankings', () => {
  const lista = [
    ag({ inicio: AGORA, servico: { id: 'a', nome: 'Polimento' }, preco_centavos: 30_000 }),
    ag({ inicio: AGORA }),
    ag({ inicio: AGORA }),
    ag({ inicio: AGORA, status: 'cancelado' }),
    ag({ inicio: AGORA, funcionario: null }),
  ]
  it('ordena serviços por quantidade concluída', () => {
    expect(rankingDeServicos(lista).map((i) => [i.nome, i.quantidade])).toEqual([
      ['Lavagem completa', 3],
      ['Polimento', 1],
    ])
  })
  it('agrupa a equipe e separa quem não tem funcionário', () => {
    expect(desempenhoDaEquipe(lista).map((i) => i.nome)).toEqual([
      'Carlos',
      'Sem funcionário definido',
    ])
  })
  it('distribui por status', () => {
    expect(distribuicaoPorStatus(lista)).toMatchObject({ pronto: 4, cancelado: 1, aguardando: 0 })
  })
})
