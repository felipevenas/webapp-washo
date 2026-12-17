import { describe, expect, it } from 'vitest'
import {
  deveAtualizar,
  etapasDaLavagem,
  fraseDaLavagem,
  indiceDaEtapaAtual,
  interpretarResposta,
  type Lavagem,
} from './acompanhamento'

const iso = (h: number, m = 0) => new Date(2026, 11, 16, h, m).toISOString()

const resposta = {
  disponivel: true,
  status: 'em_lavagem',
  inicio: iso(9, 30),
  duracao_minutos: 60,
  agendado_em: iso(8),
  em_lavagem_em: iso(9, 40),
  finalizacao_em: null,
  pronto_em: null,
  expira_em: null,
  placa: 'BRA2E19',
  modelo: 'Civic',
  servico: 'Lavagem completa',
  lava_jato: 'Lava Rápido Centro',
  lava_jato_slug: 'lava-rapido-centro',
}

const lavagem = (parcial: Partial<Lavagem>): Lavagem => {
  const r = interpretarResposta(resposta)
  if (!r.disponivel) throw new Error('fixture inválida')
  return { ...r.lavagem, ...parcial }
}

describe('interpretarResposta', () => {
  it('lê a resposta disponível', () => {
    const r = interpretarResposta(resposta)
    expect(r.disponivel && r.lavagem.placa).toBe('BRA2E19')
  })
  it('link expirado ou inexistente', () => {
    expect(interpretarResposta({ disponivel: false })).toEqual({ disponivel: false })
  })
  it('cancelado é tratado como indisponível', () => {
    expect(interpretarResposta({ ...resposta, status: 'cancelado' })).toEqual({ disponivel: false })
  })
  it('formato inesperado é erro', () => {
    expect(() => interpretarResposta({ disponivel: true })).toThrow()
  })
})

describe('etapasDaLavagem: status → etapas', () => {
  const estados = (l: Lavagem) => etapasDaLavagem(l).map((e) => e.estado)

  it('aguardando: só a chegada é atual', () => {
    const l = lavagem({ status: 'aguardando', em_lavagem_em: null })
    expect(estados(l)).toEqual(['atual', 'pendente', 'pendente', 'pendente'])
    expect(etapasDaLavagem(l)[0]!.titulo).toBe('Agendado')
    expect(indiceDaEtapaAtual('aguardando')).toBe(0)
  })
  it('em lavagem: check-in feito, lavagem atual com previsão', () => {
    const etapas = etapasDaLavagem(lavagem({}))
    expect(etapas.map((e) => e.estado)).toEqual(['feita', 'atual', 'pendente', 'pendente'])
    expect(etapas[0]!.titulo).toBe('Check-in feito')
    expect(etapas[1]!.horario).toBe('09:40')
    expect(etapas[1]!.detalhe).toBe('Previsão 10:40')
    expect(etapas[2]!.horario).toBeNull()
  })
  it('finalização', () => {
    expect(estados(lavagem({ status: 'finalizacao', finalizacao_em: iso(10, 20) }))).toEqual([
      'feita',
      'feita',
      'atual',
      'pendente',
    ])
  })
  it('pronto: tudo feito e a última é a etapa corrente', () => {
    const l = lavagem({ status: 'pronto', finalizacao_em: iso(10, 20), pronto_em: iso(10, 35) })
    expect(estados(l)).toEqual(['feita', 'feita', 'feita', 'feita'])
    expect(etapasDaLavagem(l)[3]!.horario).toBe('10:35')
    expect(indiceDaEtapaAtual('pronto')).toBe(3)
  })
})

describe('frase e polling', () => {
  it('fala do carro do cliente', () => {
    expect(fraseDaLavagem('em_lavagem', 'Civic')).toBe('Seu Civic está na lavagem')
    expect(fraseDaLavagem('pronto', 'Civic')).toBe('Seu Civic está pronto para retirar')
  })
  it('para de atualizar quando fica pronto ou indisponível', () => {
    expect(deveAtualizar({ disponivel: true, lavagem: lavagem({}) })).toBe(true)
    expect(deveAtualizar({ disponivel: true, lavagem: lavagem({ status: 'pronto' }) })).toBe(false)
    expect(deveAtualizar({ disponivel: false })).toBe(false)
    expect(deveAtualizar(undefined)).toBe(false)
  })
})
