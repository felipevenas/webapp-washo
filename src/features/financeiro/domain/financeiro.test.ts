import { describe, expect, it } from 'vitest'
import {
  esquemaLancamento,
  esquemaMeta,
  faixaDoMes,
  lancamentoParaBanco,
  percentualDaMeta,
  resumoFinanceiro,
  rotuloMes,
} from '@/features/financeiro/domain/financeiro'

describe('financeiro', () => {
  it('valida lançamento e converte valor para centavos', () => {
    const dados = esquemaLancamento.parse({
      tipo: 'despesa',
      descricao: ' Cera automotiva ',
      valor: '89,90',
      data: '2026-12-17',
      status: 'pago',
      categoria: ' Produtos ',
    })
    expect(lancamentoParaBanco(dados)).toEqual({
      tipo: 'despesa',
      descricao: 'Cera automotiva',
      valor_centavos: 8990,
      data: '2026-12-17',
      status: 'pago',
      categoria: 'Produtos',
    })
    expect(
      esquemaLancamento.safeParse({
        tipo: 'receita',
        descricao: 'X',
        valor: '0,00',
        data: '2026-12-17',
        status: 'pago',
        categoria: '',
      }).success,
    ).toBe(false)
  })

  it('resume receitas pagas, despesas, resultado e a receber', () => {
    const resumo = resumoFinanceiro([
      { tipo: 'receita', status: 'pago', valor_centavos: 10000 },
      { tipo: 'receita', status: 'pendente', valor_centavos: 5000 },
      { tipo: 'despesa', status: 'pago', valor_centavos: 2500 },
      { tipo: 'despesa', status: 'pendente', valor_centavos: 999 },
    ])
    expect(resumo).toEqual({
      receitasCentavos: 10000,
      despesasCentavos: 2500,
      resultadoCentavos: 7500,
      aReceberCentavos: 5000,
    })
  })

  it('calcula meta limitada a 100% e faixa do mês', () => {
    expect(percentualDaMeta(3000, 6000)).toBe(50)
    expect(percentualDaMeta(9000, 6000)).toBe(100)
    expect(percentualDaMeta(1000, null)).toBe(0)
    expect(esquemaMeta.parse({ valor: '6000,00' }).valor).toBe(600000)
    expect(faixaDoMes('2026-12')).toEqual({ de: '2026-12-01', ate: '2027-01-01' })
    expect(rotuloMes('2026-12')).toBe('dezembro de 2026')
  })
})
