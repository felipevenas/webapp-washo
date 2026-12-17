import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import { filtroIlikeContem } from '@/shared/utils/postgrest'
import {
  produtoParaAtualizar,
  produtoParaCriar,
  type DadosProduto,
  type Produto,
} from '@/features/estoque/catalogo/domain/produto'

/** Contrato de acesso aos produtos (insumos): as telas dependem disto, não do Supabase. */
export interface ProdutosRepositorio {
  listar(lavaJatoId: string, busca?: string): Promise<Produto[]>
  criar(lavaJatoId: string, dados: DadosProduto): Promise<Produto>
  atualizar(id: string, dados: DadosProduto): Promise<Produto>
  excluir(id: string): Promise<void>
}

const LIMITE = 200

export const produtosSupabase: ProdutosRepositorio = {
  async listar(lavaJatoId, busca) {
    let consulta = supabase
      .from('produtos')
      .select('*')
      .eq('lava_jato_id', lavaJatoId)
      .order('nome')
      .limit(LIMITE)
    const termo = busca?.trim()
    if (termo) consulta = consulta.or(filtroIlikeContem('nome', termo))
    const { data, error } = await consulta
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async criar(lavaJatoId, dados) {
    const { data, error } = await supabase
      .from('produtos')
      .insert({ ...produtoParaCriar(dados), lava_jato_id: lavaJatoId })
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizar(id, dados) {
    const { data, error } = await supabase
      .from('produtos')
      .update(produtoParaAtualizar(dados))
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async excluir(id) {
    const { error } = await supabase.from('produtos').delete().eq('id', id)
    if (error) throw traduzirErroSupabase(error)
  },
}
