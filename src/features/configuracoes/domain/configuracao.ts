import { z } from 'zod'
import type { BoxRow, ExpedienteRow, LavaJatoRow } from '@/shared/api/database.types'

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const DIAS_DA_SEMANA = [
  { valor: 0, rotulo: 'Domingo' },
  { valor: 1, rotulo: 'Segunda' },
  { valor: 2, rotulo: 'Terça' },
  { valor: 3, rotulo: 'Quarta' },
  { valor: 4, rotulo: 'Quinta' },
  { valor: 5, rotulo: 'Sexta' },
  { valor: 6, rotulo: 'Sábado' },
] as const

export function nomeDoDiaSemana(dia: number): string {
  return DIAS_DA_SEMANA.find((d) => d.valor === dia)?.rotulo ?? 'Dia inválido'
}

export const esquemaDadosLavaJato = z.object({
  nome: z.string().trim().min(2, 'Informe o nome do lava-jato.').max(120, 'Use até 120 caracteres.'),
  telefone: z.string().trim().max(20, 'Use até 20 caracteres.'),
  cidade: z.string().trim().max(80, 'Use até 80 caracteres.'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Use pelo menos 3 caracteres.')
    .max(80, 'Use até 80 caracteres.')
    .regex(SLUG, 'Use letras minúsculas, números e hífen. Ex.: lava-jato-centro.'),
  intervalo_agenda_minutos: z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v), 'Use minutos inteiros. Ex.: 30')
    .transform(Number)
    .refine((v) => v >= 15, 'Mínimo de 15 minutos.')
    .refine((v) => v <= 240, 'Máximo de 240 minutos.'),
})
/** Valores do formulário (texto). */
export type EntradaLavaJato = z.input<typeof esquemaDadosLavaJato>
/** Valores validados (intervalo em minutos). */
export type DadosLavaJato = z.output<typeof esquemaDadosLavaJato>

export const esquemaExpediente = z
  .object({
    id: z.string().optional(),
    dia_semana: z.number().int().min(0).max(6),
    aberto: z.string().regex(HORA, 'Hora inválida. Ex.: 08:00'),
    fechado: z.string().regex(HORA, 'Hora inválida. Ex.: 18:00'),
    ativo: z.boolean(),
  })
  .refine((e) => !e.ativo || e.fechado > e.aberto, {
    message: 'O fechamento precisa ser depois da abertura.',
    path: ['fechado'],
  })
export type DadosExpediente = z.infer<typeof esquemaExpediente>

export const esquemaExpedientes = z
  .array(esquemaExpediente)
  .length(7, 'O expediente precisa ter os sete dias da semana.')
  .refine((lista) => lista.some((e) => e.ativo), {
    message: 'Deixe pelo menos um dia aberto.',
  })

export const esquemaBox = z.object({
  nome: z.string().trim().min(1, 'Informe o nome do box.').max(40, 'Use até 40 caracteres.'),
  ordem: z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v), 'Use um número inteiro.')
    .transform(Number)
    .refine((v) => v >= 0 && v <= 999, 'Use um número entre 0 e 999.'),
  ativo: z.boolean(),
})
export type EntradaBox = z.input<typeof esquemaBox>
export type DadosBox = z.output<typeof esquemaBox>

export const esquemaPerfil = z.object({
  nome: z.string().trim().min(2, 'Informe seu nome.').max(120, 'Use até 120 caracteres.'),
})
export type DadosPerfil = z.infer<typeof esquemaPerfil>

export function lavaJatoParaFormulario(row: LavaJatoRow): EntradaLavaJato {
  return {
    nome: row.nome,
    telefone: row.telefone ?? '',
    cidade: row.cidade ?? '',
    slug: row.slug,
    intervalo_agenda_minutos: String(row.intervalo_agenda_minutos),
  }
}

export function lavaJatoParaBanco(dados: DadosLavaJato) {
  return {
    nome: dados.nome.trim(),
    telefone: dados.telefone.trim() || null,
    cidade: dados.cidade.trim() || null,
    slug: dados.slug,
    intervalo_agenda_minutos: dados.intervalo_agenda_minutos,
  }
}

export function expedienteParaFormulario(row: ExpedienteRow): DadosExpediente {
  return {
    id: row.id,
    dia_semana: row.dia_semana,
    aberto: row.aberto.slice(0, 5),
    fechado: row.fechado.slice(0, 5),
    ativo: row.ativo,
  }
}

export function expedientesParaBanco(lavaJatoId: string, lista: DadosExpediente[]) {
  return lista.map((e) => ({
    lava_jato_id: lavaJatoId,
    dia_semana: e.dia_semana,
    aberto: e.aberto,
    fechado: e.fechado,
    ativo: e.ativo,
  }))
}

export function boxParaFormulario(row: BoxRow): EntradaBox {
  return { nome: row.nome, ordem: String(row.ordem), ativo: row.ativo }
}

export function boxParaBanco(dados: DadosBox) {
  return { nome: dados.nome.trim(), ordem: dados.ordem, ativo: dados.ativo }
}

export function linkPublicoDeAgendamento(slug: string): string {
  return `/agendar/${slug}`
}
