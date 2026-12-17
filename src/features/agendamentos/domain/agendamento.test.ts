import { describe, expect, it } from 'vitest'
import {
  agendamentoParaBanco,
  agendamentoParaFormulario,
  copiarDoServico,
  esquemaAgendamento,
  proximaHoraCheia,
  tituloDoVeiculo,
  type DadosAgendamento,
} from './agendamento'

const base: DadosAgendamento = {
  cliente_id: 'c1',
  veiculo_id: 'v1',
  servico_id: 's1',
  funcionario_id: '',
  inicio: '2026-12-16T09:30',
  preco: '80,00',
  duracao_minutos: 60,
  observacoes: '',
}

describe('esquemaAgendamento', () => {
  it('aceita o mínimo obrigatório', () => {
    expect(esquemaAgendamento.safeParse(base).success).toBe(true)
  })
  it('exige veículo e valor válidos', () => {
    expect(esquemaAgendamento.safeParse({ ...base, veiculo_id: '' }).success).toBe(false)
    expect(esquemaAgendamento.safeParse({ ...base, preco: 'abc' }).success).toBe(false)
    expect(esquemaAgendamento.safeParse({ ...base, preco: '' }).success).toBe(false)
  })
})

describe('agendamentoParaBanco', () => {
  it('converte valor, hora local e vazios', () => {
    const r = agendamentoParaBanco(esquemaAgendamento.parse({ ...base, preco: 'R$ 1.280,50' }))
    expect(r.preco_centavos).toBe(128050)
    expect(r.funcionario_id).toBeNull()
    expect(r.observacoes).toBeNull()
    expect(new Date(r.inicio).getTime()).toBe(new Date(2026, 11, 16, 9, 30).getTime())
  })
})

describe('formulário', () => {
  it('sugere a próxima hora cheia para um agendamento novo', () => {
    expect(proximaHoraCheia(new Date(2026, 11, 16, 9, 41))).toEqual(new Date(2026, 11, 16, 10, 0))
    expect(agendamentoParaFormulario(null, new Date(2026, 11, 16, 9, 41)).inicio).toBe(
      '2026-12-16T10:00',
    )
  })
  it('copia preço e duração do serviço', () => {
    expect(copiarDoServico({ preco_centavos: 8000, duracao_minutos: 50 })).toEqual({
      preco: '80,00',
      duracao_minutos: 50,
    })
  })
  it('titula o veículo com a cor quando houver', () => {
    expect(tituloDoVeiculo({ modelo: 'Honda Civic', cor: 'prata' })).toBe('Honda Civic · prata')
    expect(tituloDoVeiculo({ modelo: 'Fiat Argo', cor: null })).toBe('Fiat Argo')
  })
})
