import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import { filtroIlikeContem } from '@/shared/utils/postgrest'
import {
  funcionarioParaBanco,
  type DadosFuncionario,
  type FiltroSituacao,
  type Funcionario,
} from '@/features/funcionarios/domain/funcionario'

export interface FiltrosFuncionarios {
  busca?: string
  situacao: FiltroSituacao
}

/** Contrato de acesso à equipe: as telas dependem disto, não do Supabase. */
export interface FuncionariosRepositorio {
  listar(lavaJatoId: string, filtros: FiltrosFuncionarios): Promise<Funcionario[]>
  criar(lavaJatoId: string, dados: DadosFuncionario): Promise<Funcionario>
  atualizar(id: string, dados: DadosFuncionario): Promise<Funcionario>
  excluir(id: string): Promise<void>
}

const LIMITE = 200

export const funcionariosSupabase: FuncionariosRepositorio = {
  async listar(lavaJatoId, { busca, situacao }) {
    let consulta = supabase
      .from('funcionarios')
      .select('*')
      .eq('lava_jato_id', lavaJatoId)
      .order('nome')
      .limit(LIMITE)
    if (situacao !== 'todos') consulta = consulta.eq('ativo', situacao === 'ativos')
    const termo = busca?.trim()
    if (termo) consulta = consulta.or(filtroIlikeContem('nome', termo))
    const { data, error } = await consulta
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async criar(lavaJatoId, dados) {
    const { data, error } = await supabase
      .from('funcionarios')
      .insert({ ...funcionarioParaBanco(dados), lava_jato_id: lavaJatoId })
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizar(id, dados) {
    const { data, error } = await supabase
      .from('funcionarios')
      .update(funcionarioParaBanco(dados))
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async excluir(id) {
    const { error } = await supabase.from('funcionarios').delete().eq('id', id)
    if (error) throw traduzirErroSupabase(error)
  },
}
