import { z } from 'zod'
import { normalizarPlaca } from '@/shared/utils/placa'
import { telefoneValido } from '@/shared/utils/telefone'
import type { CategoriaServico } from '@/shared/api/database.types'

export const esquemaServicoPortal = z.object({
  id: z.string(),
  nome: z.string(),
  categoria: z.enum(['basico', 'premium', 'detalhamento']),
  preco_centavos: z.number(),
  duracao_minutos: z.number(),
})

export type ServicoPortal = {
  id: string
  nome: string
  categoria: CategoriaServico
  preco_centavos: number
  duracao_minutos: number
}

export const esquemaPortal = z.discriminatedUnion('disponivel', [
  z.object({
    disponivel: z.literal(true),
    nome: z.string(),
    slug: z.string(),
    servicos: z.array(esquemaServicoPortal),
  }),
  z.object({ disponivel: z.literal(false) }),
])
export type PortalLavaJato = z.output<typeof esquemaPortal>

export const esquemaHorarios = z.discriminatedUnion('disponivel', [
  z.object({
    disponivel: z.literal(true),
    horarios: z.array(z.string().regex(/^\d{2}:\d{2}$/)),
  }),
  z.object({ disponivel: z.literal(false) }),
])
export type HorariosPortal = z.output<typeof esquemaHorarios>

export const esquemaRespostaAgendamento = z.union([
  z.object({
    ok: z.literal(true),
    token: z.string().regex(/^[0-9a-f]{64}$/),
    inicio: z.string(),
  }),
  z.object({ ok: z.literal(false), erro: z.string() }),
])
export type RespostaAgendamentoPortal = z.output<typeof esquemaRespostaAgendamento>

export const esquemaDadosClientePortal = z.object({
  nome: z.string().trim().min(2, 'Informe seu nome.').max(120, 'Use até 120 caracteres.'),
  telefone: z
    .string()
    .trim()
    .refine(telefoneValido, 'Informe um telefone com DDD. Ex.: (81) 99999-0000'),
  placa: z
    .string()
    .trim()
    .transform((v) => normalizarPlaca(v).value)
    .refine((v) => normalizarPlaca(v).valid, 'Informe uma placa válida. Ex.: ABC1D23'),
  modelo: z.string().trim().min(1, 'Informe o modelo do veículo.').max(80, 'Use até 80 caracteres.'),
})
export type EntradaClientePortal = z.input<typeof esquemaDadosClientePortal>
export type DadosClientePortal = z.output<typeof esquemaDadosClientePortal>

const DATA = /^\d{4}-\d{2}-\d{2}$/
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/

export function dataPortalValida(data: string): boolean {
  return DATA.test(data)
}

export function horaPortalValida(hora: string): boolean {
  return HORA.test(hora)
}

export function linkDeAcompanhamento(token: string): string {
  return `/acompanhar/${token}`
}

const MENSAGENS_ERRO: Record<string, string> = {
  lava_jato: 'Este link de agendamento não está mais disponível. Confira com o lava-jato.',
  nome: 'Informe seu nome completo.',
  telefone: 'Informe um telefone com DDD.',
  placa: 'Informe uma placa válida.',
  modelo: 'Informe o modelo do veículo.',
  servico: 'Serviço indisponível. Escolha outro serviço.',
  horario: 'Horário indisponível. Escolha outro horário.',
  lotado: 'Este horário acabou de ser ocupado. Escolha outro horário.',
}

export function mensagemErroPortal(erro: string): string {
  return MENSAGENS_ERRO[erro] ?? 'Não foi possível concluir o agendamento. Tente de novo.'
}
