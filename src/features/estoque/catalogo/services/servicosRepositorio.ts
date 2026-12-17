import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import { filtroIlikeContem } from '@/shared/utils/postgrest'
import {
  servicoParaBanco,
  type DadosServico,
  type Servico,
} from '@/features/estoque/catalogo/domain/servico'

/** Contrato de acesso ao catálogo de serviços: as telas dependem disto, não do Supabase. */
export interface ServicosRepositorio {
  listar(lavaJatoId: string, busca?: string): Promise<Servico[]>
  criar(lavaJatoId: string, dados: DadosServico): Promise<Servico>
  atualizar(id: string, dados: DadosServico): Promise<Servico>
  excluir(id: string): Promise<void>
}

const LIMITE = 200

export const servicosSupabase: ServicosRepositorio = {
  async listar(lavaJatoId, busca) {
    let consulta = supabase
      .from('servicos')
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
      .from('servicos')
      .insert({ ...servicoParaBanco(dados), lava_jato_id: lavaJatoId })
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizar(id, dados) {
    const { data, error } = await supabase
      .from('servicos')
      .update(servicoParaBanco(dados))
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async excluir(id) {
    const { error } = await supabase.from('servicos').delete().eq('id', id)
    if (error) throw traduzirErroSupabase(error)
  },
}
