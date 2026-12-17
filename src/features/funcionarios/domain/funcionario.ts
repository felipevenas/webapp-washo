import { z } from 'zod'
import type { FuncionarioRow } from '@/shared/api/database.types'
import { telefoneValido } from '@/shared/utils/telefone'

export type Funcionario = FuncionarioRow

/** Filtro da lista de equipe. */
export type FiltroSituacao = 'ativos' | 'inativos' | 'todos'

export const OPCOES_SITUACAO = [
  { valor: 'ativos', rotulo: 'Ativos' },
  { valor: 'inativos', rotulo: 'Inativos' },
  { valor: 'todos', rotulo: 'Todos' },
] as const satisfies readonly { valor: FiltroSituacao; rotulo: string }[]

export const esquemaFuncionario = z.object({
  nome: z
    .string()
    .trim()
    .min(2, 'Informe o nome do funcionário.')
    .max(120, 'Use até 120 caracteres.'),
  cargo: z.string().trim().max(60, 'Use até 60 caracteres.'),
  telefone: z
    .string()
    .trim()
    .refine((v) => !v || telefoneValido(v), 'Informe DDD e número.'),
  ativo: z.boolean(),
})
export type DadosFuncionario = z.infer<typeof esquemaFuncionario>

/** Campos vazios do formulário viram null no banco. */
export function funcionarioParaBanco(d: DadosFuncionario) {
  return {
    nome: d.nome,
    cargo: d.cargo || null,
    telefone: d.telefone || null,
    ativo: d.ativo,
  }
}

export function funcionarioParaFormulario(f?: Funcionario | null): DadosFuncionario {
  return {
    nome: f?.nome ?? '',
    cargo: f?.cargo ?? '',
    telefone: f?.telefone ?? '',
    ativo: f?.ativo ?? true,
  }
}
