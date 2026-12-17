import { describe, expect, it } from 'vitest'
import {
  agruparPorStatus,
  atrasoEmMinutos,
  formatarCronometro,
  podeMoverPara,
  progressoDoAtendimento,
  proximoStatus,
  rotuloDaAcao,
  tempoNoStatusMs,
  type AtendimentoOperacao,
} from '@/features/operacao/domain/operacao'

const base: AtendimentoOperacao = {
  id: 'a1',
  status: 'em_lavagem',
  inicio: '2026-12-17T12:00:00.000Z',
  duracao_minutos: 30,
  preco_centavos: 5000,
  criado_em: '2026-12-17T11:50:00.000Z',
  em_lavagem_em: '2026-12-17T12:00:00.000Z',
  finalizacao_em: null,
  pronto_em: null,
  cancelado_em: null,
  box_id: 'b1',
  box_nome: 'Box 1',
  cliente_nome: 'Maria',
  veiculo_placa: 'ABC1D23',
  veiculo_modelo: 'Civic',
  veiculo_cor: 'prata',
  servico_nome: 'Lavagem completa',
  funcionario_nome: 'João',
}

describe('operação', () => {
  it('respeita o fluxo de um passo por vez', () => {
    expect(proximoStatus('aguardando')).toBe('em_lavagem')
    expect(proximoStatus('finalizacao')).toBe('pronto')
    expect(proximoStatus('pronto')).toBeNull()
    expect(podeMoverPara(base, 'finalizacao')).toBe(true)
    expect(podeMoverPara(base, 'aguardando')).toBe(false)
    expect(rotuloDaAcao('em_lavagem')).toBe('Mover para Finalização')
  })

  it('agrupa por coluna ignorando cancelados', () => {
    const grupos = agruparPorStatus([
      base,
      { ...base, id: 'a2', status: 'cancelado' },
      { ...base, id: 'a3', status: 'pronto' },
    ])
    expect(grupos.em_lavagem).toHaveLength(1)
    expect(grupos.pronto).toHaveLength(1)
    expect(grupos.aguardando).toHaveLength(0)
  })

  it('calcula progresso, atraso e cronômetro', () => {
    const agora = new Date('2026-12-17T12:18:42.000Z')
    expect(progressoDoAtendimento(base, agora)).toBe(62)
    expect(formatarCronometro(tempoNoStatusMs(base, agora))).toBe('00:18:42')
    expect(atrasoEmMinutos(base, agora)).toBe(0)
    expect(atrasoEmMinutos(base, new Date('2026-12-17T12:35:00.000Z'))).toBe(5)
    expect(progressoDoAtendimento({ ...base, status: 'pronto' }, agora)).toBe(100)
  })
})
