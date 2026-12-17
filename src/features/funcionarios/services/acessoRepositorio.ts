import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type { ConvitePendente } from '@/features/funcionarios/domain/acesso'

export interface ConviteGerado {
  token: string
  expira_em: string
}

export interface AcessoRepositorio {
  convitePendente(funcionarioId: string): Promise<ConvitePendente | null>
  gerarConvite(funcionarioId: string): Promise<ConviteGerado>
  removerAcesso(funcionarioId: string): Promise<void>
}

export const acessoSupabase: AcessoRepositorio = {
  async convitePendente(funcionarioId) {
    // O token fica só com quem gerou: no banco existe apenas o hash.
    const { data, error } = await supabase
      .from('convites_funcionario')
      .select('expira_em')
      .eq('funcionario_id', funcionarioId)
      .is('usado_em', null)
      .gt('expira_em', new Date().toISOString())
      .order('expira_em', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error) throw traduzirErroSupabase(error)
    return data
  },

  async gerarConvite(funcionarioId) {
    const { data, error } = await supabase.rpc('gerar_convite_funcionario', {
      p_funcionario_id: funcionarioId,
    })
    if (error) throw traduzirErroSupabase(error)
    const r = data as Partial<ConviteGerado> | null
    if (!r?.token || !r.expira_em) throw new Error('Resposta inesperada ao gerar o convite.')
    return { token: r.token, expira_em: r.expira_em }
  },

  async removerAcesso(funcionarioId) {
    const { error } = await supabase.rpc('remover_acesso_funcionario', {
      p_funcionario_id: funcionarioId,
    })
    if (error) throw traduzirErroSupabase(error)
  },
}
