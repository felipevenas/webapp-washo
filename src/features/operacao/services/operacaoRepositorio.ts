import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import { inicioDoDia, somarDias } from '@/shared/utils/datas'
import type {
  AgendamentoRow,
  BoxRow,
  StatusAgendamento,
} from '@/shared/api/database.types'
import type { AtendimentoOperacao } from '@/features/operacao/domain/operacao'

type LinhaAgendamento = AgendamentoRow & {
  box: { nome: string } | null
  cliente: { nome: string; telefone: string | null } | null
  veiculo: { placa: string; modelo: string; cor: string | null } | null
  servico: { nome: string } | null
  funcionario: { nome: string } | null
}

export type BoxDaOperacao = Pick<BoxRow, 'id' | 'nome' | 'ordem' | 'ativo'>

export interface OperacaoRepositorio {
  listar(lavaJatoId: string): Promise<AtendimentoOperacao[]>
  listarBoxes(lavaJatoId: string): Promise<BoxDaOperacao[]>
  mudarStatus(lavaJatoId: string, id: string, status: StatusAgendamento): Promise<void>
  definirBox(lavaJatoId: string, id: string, boxId: string | null): Promise<void>
}

const CAMPOS = `
  id, status, inicio, duracao_minutos, preco_centavos, criado_em,
  em_lavagem_em, finalizacao_em, pronto_em, cancelado_em, box_id,
  token_acompanhamento, link_expira_em,
  box:boxes(nome),
  cliente:clientes(nome, telefone),
  veiculo:veiculos(placa, modelo, cor),
  servico:servicos(nome),
  funcionario:funcionarios(nome)
`

function paraAtendimento(linha: LinhaAgendamento): AtendimentoOperacao {
  return {
    id: linha.id,
    status: linha.status,
    inicio: linha.inicio,
    duracao_minutos: linha.duracao_minutos,
    preco_centavos: linha.preco_centavos,
    criado_em: linha.criado_em,
    em_lavagem_em: linha.em_lavagem_em,
    finalizacao_em: linha.finalizacao_em,
    pronto_em: linha.pronto_em,
    cancelado_em: linha.cancelado_em,
    box_id: linha.box_id,
    box_nome: linha.box?.nome ?? null,
    cliente_nome: linha.cliente?.nome ?? null,
    cliente_telefone: linha.cliente?.telefone ?? null,
    veiculo_placa: linha.veiculo?.placa ?? null,
    veiculo_modelo: linha.veiculo?.modelo ?? null,
    veiculo_cor: linha.veiculo?.cor ?? null,
    servico_nome: linha.servico?.nome ?? null,
    funcionario_nome: linha.funcionario?.nome ?? null,
    token_acompanhamento: linha.token_acompanhamento,
    link_expira_em: linha.link_expira_em,
  }
}

export const operacaoSupabase: OperacaoRepositorio = {
  async listar(lavaJatoId) {
    const hoje = inicioDoDia(new Date())
    const amanha = somarDias(hoje, 1)
    const [doDia, anteriores] = await Promise.all([
      supabase
        .from('agendamentos')
        .select(CAMPOS)
        .eq('lava_jato_id', lavaJatoId)
        .gte('inicio', hoje.toISOString())
        .lt('inicio', amanha.toISOString())
        .order('inicio'),
      supabase
        .from('agendamentos')
        .select(CAMPOS)
        .eq('lava_jato_id', lavaJatoId)
        .in('status', ['em_lavagem', 'finalizacao'])
        .lt('inicio', hoje.toISOString())
        .order('inicio'),
    ])
    if (doDia.error) throw traduzirErroSupabase(doDia.error)
    if (anteriores.error) throw traduzirErroSupabase(anteriores.error)
    const unicos = new Map<string, AtendimentoOperacao>()
    for (const linha of [
      ...((doDia.data ?? []) as unknown as LinhaAgendamento[]),
      ...((anteriores.data ?? []) as unknown as LinhaAgendamento[]),
    ]) {
      const atendimento = paraAtendimento(linha)
      unicos.set(atendimento.id, atendimento)
    }
    return [...unicos.values()].sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio))
  },

  async listarBoxes(lavaJatoId) {
    const { data, error } = await supabase
      .from('boxes')
      .select('id, nome, ordem, ativo')
      .eq('lava_jato_id', lavaJatoId)
      .eq('ativo', true)
      .order('ordem')
      .order('nome')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async mudarStatus(lavaJatoId, id, status) {
    const { error } = await supabase
      .from('agendamentos')
      .update({ status })
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
    if (error) throw traduzirErroSupabase(error)
  },

  async definirBox(lavaJatoId, id, boxId) {
    const { error } = await supabase
      .from('agendamentos')
      .update({ box_id: boxId })
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
    if (error) throw traduzirErroSupabase(error)
  },
}
