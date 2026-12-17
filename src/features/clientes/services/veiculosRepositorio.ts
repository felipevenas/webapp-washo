import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import {
  esquemaVeiculo,
  veiculoParaBanco,
  type DadosVeiculo,
  type Veiculo,
} from '@/features/clientes/domain/cliente'

export interface VeiculosRepositorio {
  listarDoCliente(clienteId: string): Promise<Veiculo[]>
  criar(lavaJatoId: string, clienteId: string, dados: DadosVeiculo): Promise<Veiculo>
  atualizar(id: string, dados: DadosVeiculo): Promise<Veiculo>
  excluir(id: string): Promise<void>
}

export const veiculosSupabase: VeiculosRepositorio = {
  async listarDoCliente(clienteId) {
    const { data, error } = await supabase
      .from('veiculos')
      .select('*')
      .eq('cliente_id', clienteId)
      .order('criado_em')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async criar(lavaJatoId, clienteId, dados) {
    const { data, error } = await supabase
      .from('veiculos')
      .insert({
        ...veiculoParaBanco(esquemaVeiculo.parse(dados)),
        lava_jato_id: lavaJatoId,
        cliente_id: clienteId,
      })
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizar(id, dados) {
    const { data, error } = await supabase
      .from('veiculos')
      .update(veiculoParaBanco(esquemaVeiculo.parse(dados)))
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async excluir(id) {
    const { error } = await supabase.from('veiculos').delete().eq('id', id)
    if (error) throw traduzirErroSupabase(error)
  },
}
