import { describe, expect, it } from 'vitest'
import { esquemaFuncionario, funcionarioParaBanco, funcionarioParaFormulario } from './funcionario'

describe('esquemaFuncionario', () => {
  it('aceita só o nome e converte vazios em null', () => {
    const r = esquemaFuncionario.parse({
      nome: '  Joana Lima ',
      cargo: '',
      telefone: '',
      ativo: true,
    })
    expect(funcionarioParaBanco(r)).toEqual({
      nome: 'Joana Lima',
      cargo: null,
      telefone: null,
      ativo: true,
    })
  })
  it('recusa nome curto', () => {
    expect(
      esquemaFuncionario.safeParse({ nome: 'J', cargo: '', telefone: '', ativo: true }).success,
    ).toBe(false)
  })
  it('recusa telefone sem DDD', () => {
    expect(
      esquemaFuncionario.safeParse({ nome: 'Joana', cargo: '', telefone: '9999-0000', ativo: true })
        .success,
    ).toBe(false)
  })
  it('recusa cargo acima de 60 caracteres', () => {
    expect(
      esquemaFuncionario.safeParse({
        nome: 'Joana',
        cargo: 'x'.repeat(61),
        telefone: '',
        ativo: true,
      }).success,
    ).toBe(false)
  })
})

describe('funcionarioParaFormulario', () => {
  it('começa ativo quando é novo', () => {
    expect(funcionarioParaFormulario(null)).toEqual({
      nome: '',
      cargo: '',
      telefone: '',
      ativo: true,
    })
  })
})
