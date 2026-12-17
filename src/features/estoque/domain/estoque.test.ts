import { describe, expect, it } from 'vitest'
import {
  esquemaMinimo,
  esquemaMovimento,
  filtrarProdutos,
  formatarQuantidade,
  parseQuantidade,
  produtoEmAlerta,
  resumoBaixoEstoque,
} from '@/features/estoque/domain/estoque'
import type { ProdutoRow } from '@/shared/api/database.types'

const produto = (id: string, atual: number, minimo: number): ProdutoRow => ({
  id,
  lava_jato_id: 'lj1',
  nome: `Produto ${id}`,
  unidade: 'un',
  custo_centavos: 1000,
  estoque_atual: atual,
  estoque_minimo: minimo,
  criado_em: '',
  atualizado_em: '',
})

describe('estoque', () => {
  it('interpreta quantidade decimal e monta texto', () => {
    expect(parseQuantidade('1,5')).toBe(1.5)
    expect(parseQuantidade('2')).toBe(2)
    expect(parseQuantidade('abc')).toBeNull()
    expect(formatarQuantidade(3, 'l')).toBe('3 l')
  })

  it('valida movimentos e mínimo', () => {
    const mov = esquemaMovimento.parse({ tipo: 'saida', quantidade: '1,5', motivo: 'Uso' })
    expect(mov.quantidade).toBe(1.5)
    expect(esquemaMovimento.safeParse({ tipo: 'saida', quantidade: '0', motivo: '' }).success).toBe(false)
    expect(esquemaMinimo.parse({ estoque_minimo: '5' }).estoque_minimo).toBe(5)
    expect(esquemaMinimo.safeParse({ estoque_minimo: '-1' }).success).toBe(false)
  })

  it('filtra produtos e aponta estoque baixo', () => {
    const lista = [produto('a', 1, 2), produto('b', 10, 2), produto('c', 0, 0)]
    expect(produtoEmAlerta(lista[0]!)).toBe(true)
    expect(produtoEmAlerta(lista[2]!)).toBe(false)
    expect(filtrarProdutos(lista, '', 'baixo')).toHaveLength(1)
    expect(filtrarProdutos(lista, 'produto b', 'todos')).toHaveLength(1)
    expect(resumoBaixoEstoque(lista)).toEqual({ baixos: 1, total: 3 })
  })
})
