import { z } from 'zod'
import type { ProdutoRow, UnidadeProduto } from '@/shared/api/database.types'

export type TipoMovimento = 'entrada' | 'saida' | 'ajuste'
export type FiltroEstoque = 'todos' | 'baixo'

export const ROTULO_MOVIMENTO: Record<TipoMovimento, string> = {
  entrada: 'Entrada',
  saida: 'Saída',
  ajuste: 'Ajuste (define o saldo)',
}

export function parseQuantidade(texto: string): number | null {
  const limpo = texto.replace(/\s/g, '').replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null
  const valor = Number(limpo)
  if (!Number.isFinite(valor) || valor < 0) return null
  return Math.round(valor * 100) / 100
}

export function quantidadeParaTexto(valor: number): string {
  return valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
}

export function formatarQuantidade(valor: number, unidade: UnidadeProduto): string {
  return `${quantidadeParaTexto(valor)} ${unidade}`
}

export const esquemaMovimento = z.object({
  tipo: z.enum(['entrada', 'saida', 'ajuste']),
  quantidade: z
    .string()
    .trim()
    .refine((v) => {
      const n = parseQuantidade(v)
      return n !== null && n > 0 && n <= 1_000_000
    }, 'Informe uma quantidade maior que zero. Ex.: 2 ou 1,5')
    .transform((v) => parseQuantidade(v) ?? 0),
  motivo: z.string().trim().max(200, 'Use até 200 caracteres.'),
})
export type EntradaMovimento = z.input<typeof esquemaMovimento>
export type DadosMovimento = z.output<typeof esquemaMovimento>

export const esquemaMinimo = z.object({
  estoque_minimo: z
    .string()
    .trim()
    .refine((v) => {
      const n = parseQuantidade(v)
      return n !== null && n <= 1_000_000
    }, 'Informe um mínimo a partir de zero. Ex.: 5')
    .transform((v) => parseQuantidade(v) ?? 0),
})
export type EntradaMinimo = z.input<typeof esquemaMinimo>
export type DadosMinimo = z.output<typeof esquemaMinimo>

export function produtoEmAlerta(produto: Pick<ProdutoRow, 'estoque_atual' | 'estoque_minimo'>) {
  return produto.estoque_minimo > 0 && produto.estoque_atual <= produto.estoque_minimo
}

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

export function filtrarProdutos(
  produtos: ProdutoRow[],
  busca: string,
  filtro: FiltroEstoque,
): ProdutoRow[] {
  const termo = normalizar(busca)
  return produtos.filter((p) => {
    if (filtro === 'baixo' && !produtoEmAlerta(p)) return false
    if (termo && !normalizar(p.nome).includes(termo)) return false
    return true
  })
}

export function resumoBaixoEstoque(produtos: ProdutoRow[]): { baixos: number; total: number } {
  return { baixos: produtos.filter(produtoEmAlerta).length, total: produtos.length }
}
