import { describe, expect, it } from 'vitest'
import { clienteParaBanco, esquemaCliente, esquemaVeiculo } from './cliente'

describe('esquemaCliente', () => {
  it('aceita só o nome', () => {
    const r = esquemaCliente.parse({
      nome: '  Mariana Couto ',
      telefone: '',
      email: '',
      observacoes: '',
    })
    expect(clienteParaBanco(r)).toEqual({
      nome: 'Mariana Couto',
      telefone: null,
      email: null,
      observacoes: null,
    })
  })
  it('recusa telefone sem DDD', () => {
    expect(
      esquemaCliente.safeParse({ nome: 'Ana', telefone: '9999-0000', email: '', observacoes: '' })
        .success,
    ).toBe(false)
  })
})

describe('esquemaVeiculo', () => {
  it('normaliza a placa Mercosul', () => {
    expect(esquemaVeiculo.parse({ placa: 'bra-2e19', modelo: 'Civic', cor: '' }).placa).toBe(
      'BRA2E19',
    )
  })
  it('recusa placa inválida', () => {
    expect(esquemaVeiculo.safeParse({ placa: 'AB12345', modelo: 'Civic', cor: '' }).success).toBe(
      false,
    )
  })
})
