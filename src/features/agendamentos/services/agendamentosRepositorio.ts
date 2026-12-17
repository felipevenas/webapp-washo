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
  atualizar(id: string, dados: AgendamentoParaBanco): Promise<Agendamento>
  /** O gatilho do banco grava os horários de cada etapa e a expiração do link. */
  mudarStatus(id: string, status: StatusAgendamento): Promise<Agendamento>
  definirBox(id: string, boxId: string | null): Promise<Agendamento>
  excluir(id: string): Promise<void>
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

  async atualizar(id, dados) {
    const { data, error } = await supabase
      .from('agendamentos')
      .update(dados)
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async mudarStatus(id, status) {
    const { data, error } = await supabase
      .from('agendamentos')
      .update({ status })
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async definirBox(id, boxId) {
    const { data, error } = await supabase
      .from('agendamentos')
      .update({ box_id: boxId })
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async excluir(id) {
    const { error } = await supabase.from('agendamentos').delete().eq('id', id)
    if (error) throw traduzirErroSupabase(error)
  },
}
