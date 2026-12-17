import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type {
  BoxRow,
  ExpedienteRow,
  LavaJatoRow,
  PerfilRow,
} from '@/shared/api/database.types'
import {
  boxParaBanco,
  expedientesParaBanco,
  lavaJatoParaBanco,
  type DadosBox,
  type DadosExpediente,
  type DadosLavaJato,
} from '@/features/configuracoes/domain/configuracao'

/** Contrato de dados das Configurações do lava-jato (só o dono escreve). */
export interface ConfiguracoesRepositorio {
  obterLavaJato(lavaJatoId: string): Promise<LavaJatoRow>
  atualizarLavaJato(lavaJatoId: string, dados: DadosLavaJato): Promise<LavaJatoRow>
  listarExpedientes(lavaJatoId: string): Promise<ExpedienteRow[]>
  salvarExpedientes(lavaJatoId: string, dados: DadosExpediente[]): Promise<ExpedienteRow[]>
  listarBoxes(lavaJatoId: string): Promise<BoxRow[]>
  criarBox(lavaJatoId: string, dados: DadosBox): Promise<BoxRow>
  atualizarBox(lavaJatoId: string, id: string, dados: DadosBox): Promise<BoxRow>
  excluirBox(lavaJatoId: string, id: string): Promise<void>
  obterPerfil(usuarioId: string): Promise<PerfilRow>
  atualizarPerfil(usuarioId: string, nome: string): Promise<PerfilRow>
}

export const configuracoesSupabase: ConfiguracoesRepositorio = {
  async obterLavaJato(lavaJatoId) {
    const { data, error } = await supabase
      .from('lava_jatos')
      .select('*')
      .eq('id', lavaJatoId)
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizarLavaJato(lavaJatoId, dados) {
    const { data, error } = await supabase
      .from('lava_jatos')
      .update(lavaJatoParaBanco(dados))
      .eq('id', lavaJatoId)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async listarExpedientes(lavaJatoId) {
    const { data, error } = await supabase
      .from('expedientes')
      .select('*')
      .eq('lava_jato_id', lavaJatoId)
      .order('dia_semana')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async salvarExpedientes(lavaJatoId, dados) {
    const { data, error } = await supabase
      .from('expedientes')
      .upsert(expedientesParaBanco(lavaJatoId, dados), { onConflict: 'lava_jato_id,dia_semana' })
      .select('*')
      .order('dia_semana')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async listarBoxes(lavaJatoId) {
    const { data, error } = await supabase
      .from('boxes')
      .select('*')
      .eq('lava_jato_id', lavaJatoId)
      .order('ordem')
      .order('nome')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async criarBox(lavaJatoId, dados) {
    const { data, error } = await supabase
      .from('boxes')
      .insert({ ...boxParaBanco(dados), lava_jato_id: lavaJatoId })
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizarBox(lavaJatoId, id, dados) {
    const { data, error } = await supabase
      .from('boxes')
      .update(boxParaBanco(dados))
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async excluirBox(lavaJatoId, id) {
    const { error } = await supabase
      .from('boxes')
      .delete()
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
    if (error) throw traduzirErroSupabase(error)
  },

  async obterPerfil(usuarioId) {
    const { data, error } = await supabase
      .from('perfis')
      .select('*')
      .eq('id', usuarioId)
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizarPerfil(usuarioId, nome) {
    const { data, error } = await supabase
      .from('perfis')
      .update({ nome: nome.trim() })
      .eq('id', usuarioId)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    const { error: erroAuth } = await supabase.auth.updateUser({ data: { nome: nome.trim() } })
    if (erroAuth) throw traduzirErroSupabase(erroAuth)
    return data
  },
}
