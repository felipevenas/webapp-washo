import { z } from 'zod'
import type {
  AgendamentoRow,
  BoxRow,
  CategoriaServico,
  ClienteRow,
  FuncionarioRow,
  ServicoRow,
  VeiculoRow,
} from '@/shared/api/database.types'
import { centavosParaTexto, paraCentavos } from '@/shared/utils/moeda'
import { paraInputDataHora } from '@/shared/utils/datas'

export type Agendamento = AgendamentoRow

/** Agendamento com o mínimo das entidades ligadas, para a agenda e a gaveta. */
export type AgendamentoDetalhado = Agendamento & {
  cliente: Pick<ClienteRow, 'id' | 'nome' | 'telefone'> | null
  veiculo: Pick<VeiculoRow, 'id' | 'placa' | 'modelo' | 'cor'> | null
  servico: Pick<ServicoRow, 'id' | 'nome' | 'categoria'> | null
  funcionario: Pick<FuncionarioRow, 'id' | 'nome'> | null
  box: Pick<BoxRow, 'id' | 'nome'> | null
}

/** Opções dos selects: só o necessário para escolher (minimização de dados). */
export type OpcaoCliente = Pick<ClienteRow, 'id' | 'nome'> & {
  veiculos: Pick<VeiculoRow, 'id' | 'placa' | 'modelo'>[]
}
export type OpcaoServico = Pick<
  ServicoRow,
  'id' | 'nome' | 'categoria' | 'preco_centavos' | 'duracao_minutos' | 'ativo'
>
export type OpcaoFuncionario = Pick<FuncionarioRow, 'id' | 'nome' | 'ativo'>
export type OpcaoBox = Pick<BoxRow, 'id' | 'nome' | 'ordem' | 'ativo'>

export const ROTULO_DA_CATEGORIA: Record<CategoriaServico, string> = {
  basico: 'Básico',
  premium: 'Premium',
  detalhamento: 'Detalhamento',
}

const PRECO_MAXIMO_CENTAVOS = 100_000_000

export const esquemaAgendamento = z.object({
  cliente_id: z.string().min(1, 'Escolha o cliente.'),
  veiculo_id: z.string().min(1, 'Escolha o veículo do cliente.'),
  servico_id: z.string().min(1, 'Escolha o serviço.'),
  funcionario_id: z.string(),
  inicio: z
    .string()
    .min(1, 'Informe a data e a hora.')
    .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Data ou hora inválida.'),
  preco: z
    .string()
    .trim()
    .refine((v) => {
      const centavos = paraCentavos(v)
      return centavos !== null && centavos >= 0 && centavos <= PRECO_MAXIMO_CENTAVOS
    }, 'Informe o valor. Ex.: 80,00'),
  duracao_minutos: z
    .number()
    .int()
    .min(5, 'Duração mínima de 5 min.')
    .max(1440, 'Duração máxima de 24 h.'),
  observacoes: z.string().trim().max(1000, 'Use até 1000 caracteres.'),
})
export type DadosAgendamento = z.infer<typeof esquemaAgendamento>

export type AgendamentoParaBanco = Pick<
  Agendamento,
  | 'cliente_id'
  | 'veiculo_id'
  | 'servico_id'
  | 'funcionario_id'
  | 'inicio'
  | 'preco_centavos'
  | 'duracao_minutos'
  | 'observacoes'
>

/** Campos vazios viram null; `inicio` (hora local do input) vira ISO com fuso. */
export function agendamentoParaBanco(d: DadosAgendamento): AgendamentoParaBanco {
  return {
    cliente_id: d.cliente_id,
    veiculo_id: d.veiculo_id,
    servico_id: d.servico_id,
    funcionario_id: d.funcionario_id || null,
    inicio: new Date(d.inicio).toISOString(),
    preco_centavos: paraCentavos(d.preco) ?? 0,
    duracao_minutos: d.duracao_minutos,
    observacoes: d.observacoes || null,
  }
}

/** Próxima hora cheia: sugestão de início para um agendamento novo. */
export function proximaHoraCheia(agora: Date): Date {
  const d = new Date(agora)
  d.setMinutes(0, 0, 0)
  d.setHours(d.getHours() + 1)
  return d
}

export function agendamentoParaFormulario(a: Agendamento | null, agora: Date): DadosAgendamento {
  return {
    cliente_id: a?.cliente_id ?? '',
    veiculo_id: a?.veiculo_id ?? '',
    servico_id: a?.servico_id ?? '',
    funcionario_id: a?.funcionario_id ?? '',
    inicio: paraInputDataHora(a ? new Date(a.inicio) : proximaHoraCheia(agora)),
    preco: a ? centavosParaTexto(a.preco_centavos) : '',
    duracao_minutos: a?.duracao_minutos ?? 60,
    observacoes: a?.observacoes ?? '',
  }
}

/** Snapshot do serviço escolhido: preço (editável depois) e duração. */
export function copiarDoServico(servico: Pick<OpcaoServico, 'preco_centavos' | 'duracao_minutos'>) {
  return {
    preco: centavosParaTexto(servico.preco_centavos),
    duracao_minutos: servico.duracao_minutos,
  }
}

/** Fim previsto do atendimento. */
export function fimPrevisto(a: Pick<Agendamento, 'inicio' | 'duracao_minutos'>): Date {
  return new Date(new Date(a.inicio).getTime() + a.duracao_minutos * 60_000)
}

/** "Honda Civic · prata" */
export function tituloDoVeiculo(v: Pick<VeiculoRow, 'modelo' | 'cor'> | null): string {
  if (!v) return 'Veículo removido'
  return v.cor ? `${v.modelo} · ${v.cor}` : v.modelo
}
