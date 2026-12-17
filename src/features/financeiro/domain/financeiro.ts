import { z } from 'zod'
import type { LancamentoFinanceiroRow } from '@/shared/api/database.types'
import { centavosParaTexto, paraCentavos } from '@/shared/utils/moeda'

export type TipoLancamento = 'receita' | 'despesa'
export type StatusLancamento = 'pendente' | 'pago'

export const ROTULO_TIPO: Record<TipoLancamento, string> = {
  receita: 'Receita',
  despesa: 'Despesa',
}

export const ROTULO_STATUS_LANCAMENTO: Record<StatusLancamento, string> = {
  pendente: 'Pendente',
  pago: 'Pago',
}

const VALOR_MAXIMO_CENTAVOS = 100_000_000
const MES = /^\d{4}-(0[1-9]|1[0-2])$/
const DATA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/

function valorValido(v: string): boolean {
  const centavos = paraCentavos(v)
  return centavos !== null && centavos > 0 && centavos <= VALOR_MAXIMO_CENTAVOS
}

export const esquemaLancamento = z.object({
  tipo: z.enum(['receita', 'despesa']),
  descricao: z
    .string()
    .trim()
    .min(2, 'Descreva o lançamento.')
    .max(160, 'Use até 160 caracteres.'),
  valor: z
    .string()
    .trim()
    .refine(valorValido, 'Informe um valor maior que zero. Ex.: 80,00')
    .transform((v) => paraCentavos(v) ?? 0),
  data: z.string().trim().regex(DATA, 'Informe uma data válida.'),
  status: z.enum(['pendente', 'pago']),
  categoria: z.string().trim().max(60, 'Use até 60 caracteres.'),
})
export type EntradaLancamento = z.input<typeof esquemaLancamento>
export type DadosLancamento = z.output<typeof esquemaLancamento>

export const esquemaMeta = z.object({
  valor: z
    .string()
    .trim()
    .refine(valorValido, 'Informe uma meta maior que zero. Ex.: 6000,00')
    .transform((v) => paraCentavos(v) ?? 0),
})
export type EntradaMeta = z.input<typeof esquemaMeta>
export type DadosMeta = z.output<typeof esquemaMeta>

export function mesAtual(agora = new Date()): string {
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`
}

export function mesValido(mes: string): boolean {
  return MES.test(mes)
}

export function dataDoMes(mes: string): string {
  return `${mes}-01`
}

export function faixaDoMes(mes: string): { de: string; ate: string } {
  const [anoTexto, mesTexto] = mes.split('-')
  const ano = Number(anoTexto)
  const m = Number(mesTexto)
  const proximoAno = m === 12 ? ano + 1 : ano
  const proximoMes = m === 12 ? 1 : m + 1
  return {
    de: `${mes}-01`,
    ate: `${proximoAno}-${String(proximoMes).padStart(2, '0')}-01`,
  }
}

export function mesDoLancamento(lancamento: Pick<LancamentoFinanceiroRow, 'data'>): string {
  return lancamento.data.slice(0, 7)
}

export function lancamentoParaFormulario(row: LancamentoFinanceiroRow): EntradaLancamento {
  return {
    tipo: row.tipo,
    descricao: row.descricao,
    valor: centavosParaTexto(row.valor_centavos),
    data: row.data,
    status: row.status,
    categoria: row.categoria ?? '',
  }
}

export function lancamentoParaBanco(dados: DadosLancamento) {
  return {
    tipo: dados.tipo,
    descricao: dados.descricao.trim(),
    valor_centavos: dados.valor,
    data: dados.data,
    status: dados.status,
    categoria: dados.categoria.trim() || null,
  }
}

export interface ResumoFinanceiro {
  receitasCentavos: number
  despesasCentavos: number
  resultadoCentavos: number
  aReceberCentavos: number
}

export function resumoFinanceiro(
  lancamentos: Pick<LancamentoFinanceiroRow, 'tipo' | 'status' | 'valor_centavos'>[],
): ResumoFinanceiro {
  let receitas = 0
  let despesas = 0
  let aReceber = 0
  for (const l of lancamentos) {
    if (l.tipo === 'receita') {
      if (l.status === 'pago') receitas += l.valor_centavos
      else aReceber += l.valor_centavos
    } else if (l.status === 'pago') {
      despesas += l.valor_centavos
    }
  }
  return {
    receitasCentavos: receitas,
    despesasCentavos: despesas,
    resultadoCentavos: receitas - despesas,
    aReceberCentavos: aReceber,
  }
}

export function percentualDaMeta(receitasPagasCentavos: number, metaCentavos: number | null): number {
  if (!metaCentavos || metaCentavos <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((receitasPagasCentavos / metaCentavos) * 100)))
}

export function rotuloMes(mes: string): string {
  const [anoTexto, mesTexto] = mes.split('-')
  const ano = Number(anoTexto)
  const indice = Number(mesTexto) - 1
  const nomes = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ]
  return `${nomes[indice] ?? ''} de ${ano}`
}
