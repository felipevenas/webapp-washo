import { z } from 'zod'
import type { ClienteRow, VeiculoRow } from '@/shared/api/database.types'
import { telefoneValido } from '@/shared/utils/telefone'
import { normalizarPlaca } from '@/shared/utils/placa'

export type Cliente = ClienteRow
export type Veiculo = VeiculoRow
export type ClienteComVeiculos = Cliente & { veiculos: Pick<Veiculo, 'id' | 'placa' | 'modelo'>[] }

const textoOpcional = (max: number) => z.string().trim().max(max, `Use até ${max} caracteres.`)

export const esquemaCliente = z.object({
  nome: z.string().trim().min(2, 'Informe o nome do cliente.').max(120, 'Use até 120 caracteres.'),
  telefone: z
    .string()
    .trim()
    .refine((v) => !v || telefoneValido(v), 'Informe DDD e número.'),
  email: z.union([
    z.literal(''),
    z
      .string()
      .trim()
      .toLowerCase()
      .max(160, 'Use até 160 caracteres.')
      .pipe(z.email('Informe um e-mail completo.')),
  ]),
  observacoes: textoOpcional(1000),
})
export type DadosCliente = z.infer<typeof esquemaCliente>

export const esquemaVeiculo = z.object({
  placa: z
    .string()
    .transform((v) => normalizarPlaca(v).value)
    .refine((v) => normalizarPlaca(v).valid, 'Placa inválida. Ex.: ABC1D23 ou ABC1234.'),
  modelo: z.string().trim().min(1, 'Informe o modelo.').max(80, 'Use até 80 caracteres.'),
  cor: textoOpcional(40),
})
export type DadosVeiculo = z.input<typeof esquemaVeiculo>

/** Campos vazios do formulário viram null no banco. */
export function clienteParaBanco(d: DadosCliente) {
  return {
    nome: d.nome,
    telefone: d.telefone || null,
    email: d.email || null,
    observacoes: d.observacoes || null,
  }
}

export function veiculoParaBanco(d: z.output<typeof esquemaVeiculo>) {
  return { placa: d.placa, modelo: d.modelo, cor: d.cor || null }
}

export function clienteParaFormulario(c?: Cliente | null): DadosCliente {
  return {
    nome: c?.nome ?? '',
    telefone: c?.telefone ?? '',
    email: c?.email ?? '',
    observacoes: c?.observacoes ?? '',
  }
}
