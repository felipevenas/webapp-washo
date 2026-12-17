import { z } from 'zod'
import type { ProdutoRow, ServicoProdutoRow, UnidadeProduto } from '@/shared/api/database.types'
import { centavosParaTexto, paraCentavos } from '@/shared/utils/moeda'
import { MAXIMO_CENTAVOS } from '@/features/estoque/catalogo/domain/servico'

export type Produto = ProdutoRow
export type { UnidadeProduto }

/** Vínculo serviço → produto com o nome e a unidade do produto para exibição. */
export type ProdutoDoServico = ServicoProdutoRow & {
  produtos: Pick<Produto, 'id' | 'nome' | 'unidade'> | null
}

export const UNIDADES = ['un', 'ml', 'l', 'g', 'kg'] as const satisfies readonly UnidadeProduto[]

export const ROTULO_DA_UNIDADE: Record<UnidadeProduto, string> = {
  un: 'Unidade (un)',
  ml: 'Mililitro (ml)',
  l: 'Litro (l)',
  g: 'Grama (g)',
  kg: 'Quilo (kg)',
}

const quantidadeDeEstoque = z
  .string()
  .trim()
  .optional()
  .refine((v) => {
    if (!v) return true
    const q = paraQuantidade(v)
    return q !== null && q >= 0 && q <= 1_000_000
  }, 'Informe uma quantidade a partir de zero. Ex.: 5 ou 1,5')
  .transform((v) => (v ? (paraQuantidade(v) ?? 0) : 0))

export const esquemaProduto = z.object({
  nome: z.string().trim().min(2, 'Informe o nome do produto.').max(80, 'Use até 80 caracteres.'),
  unidade: z.enum(UNIDADES, 'Escolha a unidade.'),
  custo: z
    .string()
    .trim()
    .refine((v) => {
      if (!v) return true
      const c = paraCentavos(v)
      return c !== null && c >= 0 && c <= MAXIMO_CENTAVOS
    }, 'Informe um valor entre R$ 0,00 e R$ 1.000.000,00.')
    .transform((v) => (v ? paraCentavos(v) : null)),
  estoque_inicial: quantidadeDeEstoque,
  estoque_minimo: quantidadeDeEstoque,
})
export type EntradaProduto = z.input<typeof esquemaProduto>
export type DadosProduto = z.output<typeof esquemaProduto>

export function produtoParaBanco(d: DadosProduto) {
  return { nome: d.nome, unidade: d.unidade, custo_centavos: d.custo }
}

/** Criação Grava o saldo inicial e o mínimo junto com o cadastro. */
export function produtoParaCriar(d: DadosProduto) {
  return {
    ...produtoParaBanco(d),
    estoque_atual: d.estoque_inicial,
    estoque_minimo: d.estoque_minimo,
  }
}

/** Atualização não altera `estoque_atual` (só a RPC de movimentos altera). */
export function produtoParaAtualizar(d: DadosProduto) {
  return { ...produtoParaBanco(d), estoque_minimo: d.estoque_minimo }
}

export function produtoParaFormulario(p?: Produto | null): EntradaProduto {
  return {
    nome: p?.nome ?? '',
    unidade: p?.unidade ?? 'un',
    custo: p?.custo_centavos != null ? centavosParaTexto(p.custo_centavos) : '',
    estoque_inicial: '',
    estoque_minimo: p ? quantidadeParaTexto(p.estoque_minimo) : '',
  }
}

/** Quantidade do banco: numeric(10, 2), maior que zero. */
const QUANTIDADE_MAXIMA = 99_999_999.99

/**
 * "1,5" | "1.5" | "2" → número com até 2 casas. Sem separador de milhar ("1.000" seria ambíguo).
 * Devolve null se não for número nesse formato.
 */
export function paraQuantidade(texto: string): number | null {
  const limpo = texto.trim()
  if (!/^\d+([.,]\d{1,2})?$/.test(limpo)) return null
  return Number(limpo.replace(',', '.'))
}

/** 1.5 → "1,5", para exibir e preencher o campo de edição. */
export function quantidadeParaTexto(quantidade: number): string {
  // Sem agrupamento de milhar, para o texto voltar pelo `paraQuantidade`.
  return quantidade.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: false })
}

/** 1.5, "l" → "1,5 l" */
export function formatarQuantidade(quantidade: number, unidade: UnidadeProduto): string {
  return `${quantidadeParaTexto(quantidade)} ${unidade}`
}

export const esquemaProdutoDoServico = z.object({
  produtoId: z.string().min(1, 'Escolha o produto.'),
  quantidade: z
    .string()
    .trim()
    .min(1, 'Informe a quantidade.')
    .refine((v) => paraQuantidade(v) !== null, 'Use números com até 2 casas decimais. Ex.: 1,5')
    .transform((v) => paraQuantidade(v) ?? 0)
    .refine((q) => q > 0 && q <= QUANTIDADE_MAXIMA, 'Informe uma quantidade maior que zero.'),
})
export type EntradaProdutoDoServico = z.input<typeof esquemaProdutoDoServico>
export type DadosProdutoDoServico = z.output<typeof esquemaProdutoDoServico>
