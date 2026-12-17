import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type { StatusAgendamento } from '@/shared/api/database.types'
import type {
  Agendamento,
  AgendamentoDetalhado,
  AgendamentoParaBanco,
} from '@/features/agendamentos/domain/agendamento'

/** Contrato de acesso a agendamentos: as telas dependem disto, não do Supabase. */
export interface AgendamentosRepositorio {
  /** Agendamentos com início em [de, ate). */
  listarPeriodo(lavaJatoId: string, de: Date, ate: Date): Promise<AgendamentoDetalhado[]>
  criar(lavaJatoId: string, dados: AgendamentoParaBanco): Promise<Agendamento>
  atualizar(lavaJatoId: string, id: string, dados: AgendamentoParaBanco): Promise<Agendamento>
  /** O gatilho do banco grava os horários de cada etapa e a expiração do link. */
  mudarStatus(lavaJatoId: string, id: string, status: StatusAgendamento): Promise<Agendamento>
  definirBox(lavaJatoId: string, id: string, boxId: string | null): Promise<Agendamento>
  excluir(lavaJatoId: string, id: string): Promise<void>
}

const COLUNAS_DETALHADAS =
  '*, cliente:clientes(id, nome, telefone), veiculo:veiculos(id, placa, modelo, cor), servico:servicos(id, nome, categoria), funcionario:funcionarios(id, nome), box:boxes(id, nome)'

export const agendamentosSupabase: AgendamentosRepositorio = {
  async listarPeriodo(lavaJatoId, de, ate) {
    const { data, error } = await supabase
      .from('agendamentos')
      .select(COLUNAS_DETALHADAS)
      .eq('lava_jato_id', lavaJatoId)
      .gte('inicio', de.toISOString())
      .lt('inicio', ate.toISOString())
      .order('inicio')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async criar(lavaJatoId, dados) {
    const { data, error } = await supabase
      .from('agendamentos')
      .insert({ ...dados, lava_jato_id: lavaJatoId })
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizar(lavaJatoId, id, dados) {
    const { data, error } = await supabase
      .from('agendamentos')
      .update(dados)
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async mudarStatus(lavaJatoId, id, status) {
    const { data, error } = await supabase
      .from('agendamentos')
      .update({ status })
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async definirBox(lavaJatoId, id, boxId) {
    const { data, error } = await supabase
      .from('agendamentos')
      .update({ box_id: boxId })
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async excluir(lavaJatoId, id) {
    const { error } = await supabase
      .from('agendamentos')
      .delete()
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
    if (error) throw traduzirErroSupabase(error)
  },
}
