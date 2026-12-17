import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type { ProdutoDoServico } from '@/features/estoque/catalogo/domain/produto'

/** Produtos usados em um serviço (tabela `servico_produtos`, PK servico_id + produto_id). */
export interface ProdutosDoServicoRepositorio {
  listar(lavaJatoId: string, servicoId: string): Promise<ProdutoDoServico[]>
  vincular(
    lavaJatoId: string,
    servicoId: string,
    produtoId: string,
    quantidade: number,
  ): Promise<void>
  alterarQuantidade(servicoId: string, produtoId: string, quantidade: number): Promise<void>
  desvincular(servicoId: string, produtoId: string): Promise<void>
}

export const produtosDoServicoSupabase: ProdutosDoServicoRepositorio = {
  async listar(lavaJatoId, servicoId) {
    const { data, error } = await supabase
      .from('servico_produtos')
      .select('*, produtos(id, nome, unidade)')
      .eq('lava_jato_id', lavaJatoId)
      .eq('servico_id', servicoId)
    if (error) throw traduzirErroSupabase(error)
    return (data ?? []).sort((a, b) =>
      (a.produtos?.nome ?? '').localeCompare(b.produtos?.nome ?? '', 'pt-BR'),
    )
  },

  async vincular(lavaJatoId, servicoId, produtoId, quantidade) {
    const { error } = await supabase.from('servico_produtos').insert({
      lava_jato_id: lavaJatoId,
      servico_id: servicoId,
      produto_id: produtoId,
      quantidade,
    })
    if (error) throw traduzirErroSupabase(error)
  },

  async alterarQuantidade(servicoId, produtoId, quantidade) {
    const { error } = await supabase
      .from('servico_produtos')
      .update({ quantidade })
      .eq('servico_id', servicoId)
      .eq('produto_id', produtoId)
    if (error) throw traduzirErroSupabase(error)
  },

  async desvincular(servicoId, produtoId) {
    const { error } = await supabase
      .from('servico_produtos')
      .delete()
      .eq('servico_id', servicoId)
      .eq('produto_id', produtoId)
    if (error) throw traduzirErroSupabase(error)
  },
}
