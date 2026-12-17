import { describe, expect, it } from 'vitest'
import {
  acompanhamentoAtivo,
  agruparPorStatus,
  atrasoEmMinutos,
  destinosPossiveis,
  formatarCronometro,
  podeMoverPara,
  progressoDoAtendimento,
  proximoStatus,
  rotuloDaAcao,
  tempoNoStatusMs,
  whatsappDoAtendimento,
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
  cliente_nome: 'Maria Souza',
  cliente_telefone: '(81) 99999-0000',
  veiculo_placa: 'ABC1D23',
  veiculo_modelo: 'Civic',
  veiculo_cor: 'prata',
  servico_nome: 'Lavagem completa',
  funcionario_nome: 'João',
  token_acompanhamento: 'a'.repeat(64),
  link_expira_em: null,
}

describe('operação', () => {
  it('mantém o avanço de um passo e permite arrastar para qualquer outra coluna', () => {
    expect(proximoStatus('aguardando')).toBe('em_lavagem')
    expect(proximoStatus('finalizacao')).toBe('pronto')
    expect(proximoStatus('pronto')).toBeNull()
    expect(podeMoverPara(base, 'finalizacao')).toBe(true)
    expect(podeMoverPara(base, 'aguardando')).toBe(true)
    expect(podeMoverPara(base, 'pronto')).toBe(true)
    expect(podeMoverPara(base, 'em_lavagem')).toBe(false)
    expect(destinosPossiveis(base).map((c) => c.status)).toEqual([
      'aguardando',
      'finalizacao',
      'pronto',
    ])
    expect(rotuloDaAcao('em_lavagem')).toBe('Mover para Finalização')
  })

  it('monta o WhatsApp com o link público de acompanhamento', () => {
    const link = whatsappDoAtendimento(base, 'https://app.washo.com.br')
    expect(link).toContain('https://wa.me/5581999990000?text=')
    expect(decodeURIComponent(link)).toContain('Oi, Maria!')
    expect(decodeURIComponent(link)).toContain(
      `https://app.washo.com.br/acompanhar/${'a'.repeat(64)}`,
    )
    const agora = new Date('2026-12-17T12:10:00.000Z')
    expect(acompanhamentoAtivo(base, agora)).toBe(true)
    expect(
      acompanhamentoAtivo({ ...base, link_expira_em: '2026-12-17T12:00:00.000Z' }, agora),
    ).toBe(false)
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
