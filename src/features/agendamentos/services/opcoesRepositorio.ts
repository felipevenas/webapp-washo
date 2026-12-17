import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type {
  OpcaoBox,
  OpcaoCliente,
  OpcaoFuncionario,
  OpcaoServico,
} from '@/features/agendamentos/domain/agendamento'

/**
 * Consultas enxutas para os selects do formulário de agendamento: só as colunas
 * necessárias para escolher (nada de telefone, e-mail ou observações).
 */
export interface OpcoesRepositorio {
  clientes(lavaJatoId: string): Promise<OpcaoCliente[]>
  servicos(lavaJatoId: string): Promise<OpcaoServico[]>
  funcionarios(lavaJatoId: string): Promise<OpcaoFuncionario[]>
  boxes(lavaJatoId: string): Promise<OpcaoBox[]>
}

const LIMITE_CLIENTES = 1000

export const opcoesSupabase: OpcoesRepositorio = {
  async clientes(lavaJatoId) {
    const { data, error } = await supabase
      .from('clientes')
      .select('id, nome, veiculos(id, placa, modelo)')
      .eq('lava_jato_id', lavaJatoId)
      .order('nome')
      .limit(LIMITE_CLIENTES)
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async servicos(lavaJatoId) {
    const { data, error } = await supabase
      .from('servicos')
      .select('id, nome, categoria, preco_centavos, duracao_minutos, ativo')
      .eq('lava_jato_id', lavaJatoId)
      .order('nome')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async funcionarios(lavaJatoId) {
    const { data, error } = await supabase
      .from('funcionarios')
      .select('id, nome, ativo')
      .eq('lava_jato_id', lavaJatoId)
      .order('nome')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async boxes(lavaJatoId) {
    const { data, error } = await supabase
      .from('boxes')
      .select('id, nome, ordem, ativo')
      .eq('lava_jato_id', lavaJatoId)
      .order('ordem')
      .order('nome')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },
}
