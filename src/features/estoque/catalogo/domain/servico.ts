import { z } from 'zod'
import type { CategoriaServico, ServicoRow } from '@/shared/api/database.types'
import { centavosParaTexto, paraCentavos } from '@/shared/utils/moeda'

export type Servico = ServicoRow
export type { CategoriaServico }

/** Limite do banco para valores em centavos (R$ 1.000.000,00). */
export const MAXIMO_CENTAVOS = 100_000_000

export const CATEGORIAS = [
  'basico',
  'premium',
  'detalhamento',
] as const satisfies readonly CategoriaServico[]

export const ROTULO_DA_CATEGORIA: Record<CategoriaServico, string> = {
  basico: 'Básico',
  premium: 'Premium',
  detalhamento: 'Detalhamento',
}

const DURACAO_MINIMA = 5
const DURACAO_MAXIMA = 1440

const centavosValidos = (c: number | null): c is number =>
  c !== null && c >= 0 && c <= MAXIMO_CENTAVOS

export const esquemaServico = z.object({
  nome: z.string().trim().min(2, 'Informe o nome do serviço.').max(80, 'Use até 80 caracteres.'),
  descricao: z.string().trim().max(500, 'Use até 500 caracteres.'),
  categoria: z.enum(CATEGORIAS, 'Escolha a categoria.'),
  preco: z
    .string()
    .trim()
    .min(1, 'Informe o preço.')
    .refine(
      (v) => centavosValidos(paraCentavos(v)),
      'Informe um valor entre R$ 0,00 e R$ 1.000.000,00.',
    )
    .transform((v) => paraCentavos(v) ?? 0),
  duracao: z
    .string()
    .trim()
    .min(1, 'Informe a duração.')
    .refine((v) => /^\d+$/.test(v), 'Use minutos inteiros.')
    .transform(Number)
    .refine(
      (v) => v >= DURACAO_MINIMA && v <= DURACAO_MAXIMA,
      `Informe entre ${DURACAO_MINIMA} e ${DURACAO_MAXIMA} minutos.`,
    ),
  ativo: z.boolean(),
})
/** Valores do formulário (texto). */
export type EntradaServico = z.input<typeof esquemaServico>
/** Valores validados (preço em centavos, duração em minutos). */
export type DadosServico = z.output<typeof esquemaServico>

/** Campos vazios do formulário viram null no banco. */
export function servicoParaBanco(d: DadosServico) {
  return {
    nome: d.nome,
    descricao: d.descricao || null,
    categoria: d.categoria,
    preco_centavos: d.preco,
    duracao_minutos: d.duracao,
    ativo: d.ativo,
  }
}

export function servicoParaFormulario(s?: Servico | null): EntradaServico {
  return {
    nome: s?.nome ?? '',
    descricao: s?.descricao ?? '',
    categoria: s?.categoria ?? 'basico',
    preco: s ? centavosParaTexto(s.preco_centavos) : '',
    duracao: s ? String(s.duracao_minutos) : '',
    ativo: s?.ativo ?? true,
  }
}
