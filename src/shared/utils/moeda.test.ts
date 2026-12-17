import { describe, expect, it } from 'vitest'
import { centavosParaTexto, formatarCentavos, paraCentavos } from './moeda'

describe('moeda', () => {
  it('formata no padrão R$ 1.280,00', () => {
    expect(formatarCentavos(128000)).toBe('R$ 1.280,00')
  })
  it.each([
    ['1.280,50', 128050],
    ['80', 8000],
    ['R$ 80,00', 8000],
    ['12.5', 1250],
    ['', null],
    ['abc', null],
  ])('%s → %s centavos', (texto, esperado) => {
    expect(paraCentavos(texto)).toBe(esperado)
  })
  it('volta para texto de edição', () => {
    expect(centavosParaTexto(8000)).toBe('80,00')
  })
})
