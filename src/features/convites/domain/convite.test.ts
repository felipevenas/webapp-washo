import { describe, expect, it } from 'vitest'
import { lerConvite } from './convite'

describe('lerConvite', () => {
  it('lê um convite válido', () => {
    expect(
      lerConvite({ valido: true, lava_jato_nome: 'Bom Banho', funcionario_nome: 'Carlos' }),
    ).toEqual({
      valido: true,
      lavaJatoNome: 'Bom Banho',
      funcionarioNome: 'Carlos',
    })
  })
  it('trata resposta incompleta ou inválida como convite inválido', () => {
    expect(lerConvite({ valido: true })).toEqual({ valido: false })
    expect(lerConvite(null)).toEqual({ valido: false })
  })
})
