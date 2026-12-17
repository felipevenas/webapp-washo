import { describe, expect, it } from 'vitest'
import {
  esquemaProduto,
  esquemaProdutoDoServico,
  formatarQuantidade,
  paraQuantidade,
  produtoParaAtualizar,
  produtoParaBanco,
  produtoParaCriar,
  produtoParaFormulario,
  quantidadeParaTexto,
} from './produto'

describe('esquemaProduto', () => {
  it('custo vazio vira null', () => {
    const r = esquemaProduto.parse({ nome: ' Shampoo neutro ', unidade: 'l', custo: '' })
    expect(produtoParaBanco(r)).toEqual({
      nome: 'Shampoo neutro',
      unidade: 'l',
      custo_centavos: null,
    })
  })
  it('converte o custo para centavos', () => {
    expect(esquemaProduto.parse({ nome: 'Cera', unidade: 'g', custo: '42,90' }).custo).toBe(4290)
  })
  it.each([
    ['unidade desconhecida', { unidade: 'cx' }],
    ['custo não numérico', { custo: 'caro' }],
    ['custo negativo', { custo: '-1' }],
    ['nome curto', { nome: 'C' }],
  ])('recusa %s', (_caso, campos) => {
    expect(
      esquemaProduto.safeParse({ nome: 'Cera', unidade: 'un', custo: '', ...campos }).success,
    ).toBe(false)
  })
  it('preenche o formulário a partir do produto', () => {
    expect(
      produtoParaFormulario({
        id: '1',
        lava_jato_id: 'lj',
        nome: 'Cera',
        unidade: 'g',
        custo_centavos: 4290,
        estoque_atual: 5,
        estoque_minimo: 2,
        criado_em: '',
        atualizado_em: '',
      }),
    ).toEqual({
      nome: 'Cera',
      unidade: 'g',
      custo: '42,90',
      estoque_inicial: '',
      estoque_minimo: '2',
    })
  })
  it('criação leva saldo inicial e atualização não altera o saldo', () => {
    const d = esquemaProduto.parse({
      nome: 'Shampoo',
      unidade: 'l',
      custo: '20,00',
      estoque_inicial: '5',
      estoque_minimo: '2',
    })
    expect(produtoParaCriar(d)).toEqual({
      nome: 'Shampoo',
      unidade: 'l',
      custo_centavos: 2000,
      estoque_atual: 5,
      estoque_minimo: 2,
    })
    expect(produtoParaAtualizar(d)).toEqual({
      nome: 'Shampoo',
      unidade: 'l',
      custo_centavos: 2000,
      estoque_minimo: 2,
    })
  })
})

describe('quantidade', () => {
  it.each([
    ['2', 2],
    ['1,5', 1.5],
    ['0.25', 0.25],
    [' 10 ', 10],
    ['1,555', null],
    ['1.000', null],
    ['abc', null],
    ['', null],
  ])('%s → %s', (texto, esperado) => {
    expect(paraQuantidade(texto)).toBe(esperado)
  })
  it('formata com a unidade', () => {
    expect(formatarQuantidade(1.5, 'l')).toBe('1,5 l')
    expect(quantidadeParaTexto(1200)).toBe('1200')
  })
  it('exige produto e quantidade maior que zero', () => {
    expect(esquemaProdutoDoServico.parse({ produtoId: 'p1', quantidade: '0,5' })).toEqual({
      produtoId: 'p1',
      quantidade: 0.5,
    })
    expect(esquemaProdutoDoServico.safeParse({ produtoId: 'p1', quantidade: '0' }).success).toBe(
      false,
    )
    expect(esquemaProdutoDoServico.safeParse({ produtoId: '', quantidade: '1' }).success).toBe(
      false,
    )
  })
})
