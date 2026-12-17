import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type { ServicoRapido, FuncionarioRapido, RespostaAgendamentoRapido, DadosAgendamentoRapido } from '@/features/visao-geral/domain/agendamentoRapido'
import {
  agendamentoRapidoParaRpc,
  esquemaRespostaAgendamentoRapido,
} from '@/features/visao-geral/domain/agendamentoRapido'

export interface AgendamentoRapidoRepositorio {
  listarOpcoes(lavaJatoId: string): Promise<{
    servicos: ServicoRapido[]
    funcionarios: FuncionarioRapido[]
  }>
  criar(dados: DadosAgendamentoRapido): Promise<RespostaAgendamentoRapido>
}

export const agendamentoRapidoSupabase: AgendamentoRapidoRepositorio = {
  async listarOpcoes(lavaJatoId) {
    const [servicos, funcionarios] = await Promise.all([
      supabase
        .from('servicos')
        .select('id, nome, categoria, preco_centavos, duracao_minutos')
        .eq('lava_jato_id', lavaJatoId)
        .eq('ativo', true)
        .order('nome'),
      supabase
        .from('funcionarios')
        .select('id, nome')
        .eq('lava_jato_id', lavaJatoId)
        .eq('ativo', true)
        .order('nome'),
    ])
    if (servicos.error) throw traduzirErroSupabase(servicos.error)
    if (funcionarios.error) throw traduzirErroSupabase(funcionarios.error)
    return {
      servicos: servicos.data ?? [],
      funcionarios: funcionarios.data ?? [],
    }
  },

  async criar(dados) {
    const { data, error } = await supabase.rpc('agendar_rapido', agendamentoRapidoParaRpc(dados))
    if (error) throw traduzirErroSupabase(error)
    return esquemaRespostaAgendamentoRapido.parse(data)
  },
}
