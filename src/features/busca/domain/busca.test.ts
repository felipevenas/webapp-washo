import { describe, expect, it } from 'vitest'
import { destinoDoResultado, termosDeBusca } from './busca'

describe('termosDeBusca', () => {
  it('ignora termos curtos', () => {
    expect(termosDeBusca(' a ')).toBeNull()
  })
  it('reconhece placa parcial', () => {
    expect(termosDeBusca('bra-2e')).toMatchObject({ placa: 'BRA2E', digitos: null })
  })
  it('reconhece telefone e não trata nome com acento como placa', () => {
    expect(termosDeBusca('(71) 9981')).toMatchObject({ digitos: '719981', placa: null })
    expect(termosDeBusca('João')).toMatchObject({ placa: null })
  })
})

describe('destinoDoResultado', () => {
  it('leva veículo para a gaveta do dono', () => {
    expect(
      destinoDoResultado({
        tipo: 'veiculo',
        id: 'v',
        clienteId: 'c1',
        placa: 'BRA2E19',
        modelo: 'Civic',
        clienteNome: 'Ana',
      }),
    ).toBe('/clientes?abrir=c1')
  })
})
