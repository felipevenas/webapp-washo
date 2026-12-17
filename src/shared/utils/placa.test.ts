import { describe, expect, it } from 'vitest'
import { normalizarPlaca } from './placa'

describe('normalizarPlaca', () => {
  it('reconhece Mercosul', () => {
    expect(normalizarPlaca('bra-2e19')).toEqual({ value: 'BRA2E19', valid: true, mercosul: true })
  })
  it('reconhece padrão antigo', () => {
    expect(normalizarPlaca('abc 1234')).toEqual({ value: 'ABC1234', valid: true, mercosul: false })
  })
  it('corta em 7 e recusa formato errado', () => {
    expect(normalizarPlaca('1BC12345')).toEqual({ value: '1BC1234', valid: false, mercosul: false })
  })
})
