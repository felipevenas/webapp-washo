import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type { ServicoRow, SolicitacaoAgendamentoRow } from '@/shared/api/database.types'
import {
  esquemaRespostaAceiteExterno,
  esquemaRespostaRecusaExterna,
  type RespostaAceiteExterno,
  type SolicitacaoExterna,
} from '@/features/agendamentos/domain/solicitacaoExterna'

export type RespostaRecusaExterna = ReturnType<typeof esquemaRespostaRecusaExterna.parse>

export interface SolicitacoesExternasRepositorio {
  listarPendentes(lavaJatoId: string): Promise<SolicitacaoExterna[]>
  aceitar(id: string): Promise<RespostaAceiteExterno>
  recusar(id: string): Promise<RespostaRecusaExterna>
}

const CAMPOS = `
  id, lava_jato_id, servico_id, inicio, nome, telefone, placa, modelo,
  preco_centavos, duracao_minutos, status, agendamento_id, decidido_por,
  decidido_em, criado_em, atualizado_em,
  servico:servicos(id, nome)
`

type LinhaSolicitacao = SolicitacaoAgendamentoRow & {
  servico: Pick<ServicoRow, 'id' | 'nome'> | null
}

export const solicitacoesExternasSupabase: SolicitacoesExternasRepositorio = {
  async listarPendentes(lavaJatoId) {
    const { data, error } = await supabase
      .from('solicitacoes_agendamento')
      .select(CAMPOS)
      .eq('lava_jato_id', lavaJatoId)
      .eq('status', 'pendente')
      .order('inicio')
    if (error) throw traduzirErroSupabase(error)
    return (data ?? []) as unknown as LinhaSolicitacao[]
  },

  async aceitar(id) {
    const { data, error } = await supabase.rpc('aceitar_solicitacao_externa', {
      p_solicitacao_id: id,
    })
    if (error) throw traduzirErroSupabase(error)
    return esquemaRespostaAceiteExterno.parse(data)
  },

  async recusar(id) {
    const { data, error } = await supabase.rpc('recusar_solicitacao_externa', {
      p_solicitacao_id: id,
    })
    if (error) throw traduzirErroSupabase(error)
    return esquemaRespostaRecusaExterna.parse(data)
  },
}
