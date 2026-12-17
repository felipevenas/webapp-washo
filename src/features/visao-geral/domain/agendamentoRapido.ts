import { z } from 'zod'
import { normalizarPlaca } from '@/shared/utils/placa'
import { telefoneValido } from '@/shared/utils/telefone'
import { paraInputDataHora } from '@/shared/utils/datas'
import type { FuncionarioRow, ServicoRow } from '@/shared/api/database.types'

export type ServicoRapido = Pick<
  ServicoRow,
  'id' | 'nome' | 'categoria' | 'preco_centavos' | 'duracao_minutos'
>
export type FuncionarioRapido = Pick<FuncionarioRow, 'id' | 'nome'>

export const esquemaAgendamentoRapido = z.object({
  servico_id: z.string().min(1, 'Escolha o serviço.'),
  inicio: z
    .string()
    .min(1, 'Informe a data e a hora.')
    .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Data ou hora inválida.'),
  nome: z.string().trim().min(2, 'Informe o nome do cliente.').max(120, 'Use até 120 caracteres.'),
  telefone: z
    .string()
    .trim()
    .refine(telefoneValido, 'Informe DDD e número. Ex.: (71) 99999-0000'),
  placa: z
    .string()
    .trim()
    .transform((v) => normalizarPlaca(v).value)
    .refine((v) => normalizarPlaca(v).valid, 'Placa inválida. Ex.: ABC1D23'),
  modelo: z.string().trim().min(1, 'Informe o modelo do veículo.').max(80, 'Use até 80 caracteres.'),
  cor: z.string().trim().max(40, 'Use até 40 caracteres.'),
  funcionario_id: z.string(),
  observacoes: z.string().trim().max(1000, 'Use até 1000 caracteres.'),
})
export type EntradaAgendamentoRapido = z.input<typeof esquemaAgendamentoRapido>
export type DadosAgendamentoRapido = z.output<typeof esquemaAgendamentoRapido>

export const esquemaRespostaAgendamentoRapido = z.union([
  z.object({
    ok: z.literal(true),
    agendamento_id: z.string(),
    cliente_id: z.string(),
    veiculo_id: z.string(),
    inicio: z.string(),
    token: z.string(),
  }),
  z.object({ ok: z.literal(false), erro: z.string() }),
])
export type RespostaAgendamentoRapido = z.output<typeof esquemaRespostaAgendamentoRapido>

const MENSAGENS_ERRO: Record<string, string> = {
  permissao: 'Você não tem permissão para criar agendamentos.',
  nome: 'Informe o nome do cliente.',
  telefone: 'Informe um telefone com DDD.',
  placa: 'Informe uma placa válida.',
  modelo: 'Informe o modelo do veículo.',
  cor: 'A cor do veículo é muito longa.',
  observacoes: 'As observações são muito longas.',
  inicio: 'Informe uma data e hora válidas.',
  servico: 'Serviço indisponível. Escolha outro serviço ativo.',
  funcionario: 'Funcionário indisponível. Escolha outro funcionário ativo.',
}

export function mensagemErroAgendamentoRapido(erro: string): string {
  return MENSAGENS_ERRO[erro] ?? 'Não foi possível criar o agendamento. Tente de novo.'
}

export function inicioSugeridoRapido(agora = new Date()): string {
  const d = new Date(agora)
  d.setMinutes(0, 0, 0)
  d.setHours(d.getHours() + 1)
  return paraInputDataHora(d)
}

export function agendamentoRapidoParaRpc(dados: DadosAgendamentoRapido) {
  return {
    p_servico_id: dados.servico_id,
    p_inicio: new Date(dados.inicio).toISOString(),
    p_nome: dados.nome,
    p_telefone: dados.telefone,
    p_placa: dados.placa,
    p_modelo: dados.modelo,
    p_cor: dados.cor || null,
    p_funcionario_id: dados.funcionario_id || null,
    p_observacoes: dados.observacoes || null,
  }
}
