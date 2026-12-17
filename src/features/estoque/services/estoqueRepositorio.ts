import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type { ProdutoRow } from '@/shared/api/database.types'
import type { DadosMovimento } from '@/features/estoque/domain/estoque'

export interface EstoqueRepositorio {
  listarProdutos(lavaJatoId: string): Promise<ProdutoRow[]>
  registrarMovimento(produtoId: string, dados: DadosMovimento): Promise<number>
  atualizarMinimo(lavaJatoId: string, produtoId: string, minimo: number): Promise<ProdutoRow>
}

export const estoqueSupabase: EstoqueRepositorio = {
  async listarProdutos(lavaJatoId) {
    const { data, error } = await supabase
      .from('produtos')
      .select('*')
      .eq('lava_jato_id', lavaJatoId)
      .order('nome')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async registrarMovimento(produtoId, dados) {
    const { data, error } = await supabase.rpc('registrar_movimento_estoque', {
      p_produto_id: produtoId,
      p_tipo: dados.tipo,
      p_quantidade: dados.quantidade,
      p_motivo: dados.motivo.trim() || null,
      p_agendamento_id: null,
    })
    if (error) throw traduzirErroSupabase(error)
    const resultado = data as { estoque_atual?: number | string } | null
    return Number(resultado?.estoque_atual ?? 0)
  },

  async atualizarMinimo(lavaJatoId, produtoId, minimo) {
    const { data, error } = await supabase
      .from('produtos')
      .update({ estoque_minimo: minimo })
      .eq('id', produtoId)
      .eq('lava_jato_id', lavaJatoId)
      .select('*')
      .single()
    if (error) throw traduzirErroSupabase(error)
    return data
  },
}
