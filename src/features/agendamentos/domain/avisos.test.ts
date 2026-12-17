import { describe, expect, it } from 'vitest'
import type { AgendamentoDetalhado } from './agendamento'
import { avisosDoDia } from './avisos'

const ag = (
  id: string,
  inicio: string,
  status: AgendamentoDetalhado['status'],
  pronto_em: string | null = null,
) => ({ id, inicio, status, pronto_em }) as AgendamentoDetalhado

describe('avisosDoDia', () => {
  const hoje = new Date(2026, 11, 17, 10, 0)
  const lista = [
    ag('a', new Date(2026, 11, 17, 14, 0).toISOString(), 'aguardando'),
    ag('b', new Date(2026, 11, 17, 9, 0).toISOString(), 'aguardando'),
    ag(
      'c',
      new Date(2026, 11, 17, 8, 0).toISOString(),
      'pronto',
      new Date(2026, 11, 17, 9, 30).toISOString(),
    ),
    ag('d', new Date(2026, 11, 17, 8, 30).toISOString(), 'em_lavagem'),
    ag('e', new Date(2026, 11, 18, 9, 0).toISOString(), 'aguardando'),
    ag('f', new Date(2026, 11, 17, 7, 0).toISOString(), 'cancelado'),
  ]

  it('separa prontos e aguardando de hoje, ordenados', () => {
    const r = avisosDoDia(lista, hoje)
    expect(r.prontos.map((a) => a.id)).toEqual(['c'])
    expect(r.aguardando.map((a) => a.id)).toEqual(['b', 'a'])
    expect(r.total).toBe(3)
  })

  it('ignora outros dias, cancelados e em andamento', () => {
    expect(avisosDoDia([lista[3]!, lista[4]!, lista[5]!], hoje).total).toBe(0)
  })
})
