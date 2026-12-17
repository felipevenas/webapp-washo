import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type {
  LancamentoFinanceiroRow,
  MetaFinanceiraRow,
} from '@/shared/api/database.types'
import {
  dataDoMes,
  faixaDoMes,
  lancamentoParaBanco,
  type DadosLancamento,
} from '@/features/financeiro/domain/financeiro'

export interface FinanceiroRepositorio {
  listar(lavaJatoId: string, mes: string): Promise<LancamentoFinanceiroRow[]>
  criar(lavaJatoId: string, dados: DadosLancamento): Promise<LancamentoFinanceiroRow>
  atualizar(
    lavaJatoId: string,
    id: string,
    dados: DadosLancamento,
  ): Promise<LancamentoFinanceiroRow>
  excluir(lavaJatoId: string, id: string): Promise<void>
  obterMeta(lavaJatoId: string, mes: string): Promise<MetaFinanceiraRow | null>
  salvarMeta(lavaJatoId: string, mes: string, valorCentavos: number): Promise<MetaFinanceiraRow>
}

export const financeiroSupabase: FinanceiroRepositorio = {
  async listar(lavaJatoId, mes) {
    const periodo = faixaDoMes(mes)
    const { data, error } = await supabase
      .from('lancamentos_financeiros')
      .select('*')
      .eq('lava_jato_id', lavaJatoId)
      .gte('data', periodo.de)
      .lt('data', periodo.ate)
      .order('data', { ascending: false })
      .order('criado_em', { ascending: false })
      .limit(500)
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async criar(lavaJatoId, dados) {
    const { data, error } = await supabase
      .from('lancamentos_financeiros')
      .insert({ ...lancamentoParaBanco(dados), lava_jato_id: lavaJatoId })
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async atualizar(lavaJatoId, id, dados) {
    const { data, error } = await supabase
      .from('lancamentos_financeiros')
      .update(lancamentoParaBanco(dados))
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async excluir(lavaJatoId, id) {
    const { error } = await supabase
      .from('lancamentos_financeiros')
      .delete()
      .eq('id', id)
      .eq('lava_jato_id', lavaJatoId)
    if (error) throw traduzirErroSupabase(error)
  },

  async obterMeta(lavaJatoId, mes) {
    const { data, error } = await supabase
      .from('metas_financeiras')
      .select('*')
      .eq('lava_jato_id', lavaJatoId)
      .eq('mes', dataDoMes(mes))
      .maybeSingle()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async salvarMeta(lavaJatoId, mes, valorCentavos) {
    const { data, error } = await supabase
      .from('metas_financeiras')
      .upsert(
        { lava_jato_id: lavaJatoId, mes: dataDoMes(mes), valor_centavos: valorCentavos },
        { onConflict: 'lava_jato_id,mes' },
      )
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },
}
