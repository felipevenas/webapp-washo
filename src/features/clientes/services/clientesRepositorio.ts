import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import { filtroIlikeContem } from '@/shared/utils/postgrest'
import {
  clienteParaBanco,
  type Cliente,
  type ClienteComVeiculos,
  type DadosCliente,
} from '@/features/clientes/domain/cliente'

/** Contrato de acesso a clientes: as telas dependem disto, não do Supabase. */
export interface ClientesRepositorio {
  listar(lavaJatoId: string, busca?: string): Promise<ClienteComVeiculos[]>
  obter(id: string): Promise<Cliente>
  criar(lavaJatoId: string, dados: DadosCliente): Promise<Cliente>
  atualizar(id: string, dados: DadosCliente): Promise<Cliente>
  excluir(id: string): Promise<void>
}

const LIMITE = 200

export const clientesSupabase: ClientesRepositorio = {
  async listar(lavaJatoId, busca) {
    let consulta = supabase
      .from('clientes')
      .select('*, veiculos(id, placa, modelo)')
      .eq('lava_jato_id', lavaJatoId)
      .order('nome')
      .limit(LIMITE)
    const termo = busca?.trim()
    if (termo) {
      const filtros = [filtroIlikeContem('nome', termo), filtroIlikeContem('email', termo)]
      const digitos = termo.replace(/\D/g, '')
      if (digitos.length >= 3) filtros.push(filtroIlikeContem('telefone', digitos))
      consulta = consulta.or(filtros.join(','))
    }
    const { data, error } = await consulta
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async obter(id) {
    const { data, error } = await supabase.from('clientes').select('*').eq('id', id).single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async criar(lavaJatoId, dados) {
    const { data, error } = await supabase
      .from('clientes')
      .insert({ ...clienteParaBanco(dados), lava_jato_id: lavaJatoId })
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizar(id, dados) {
    const { data, error } = await supabase
      .from('clientes')
      .update(clienteParaBanco(dados))
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async excluir(id) {
    const { error } = await supabase.from('clientes').delete().eq('id', id)
    if (error) throw traduzirErroSupabase(error)
  },
}
