import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import {
  esquemaHorarios,
  esquemaPortal,
  esquemaRespostaAgendamento,
  type DadosClientePortal,
  type HorariosPortal,
  type PortalLavaJato,
  type RespostaAgendamentoPortal,
} from '@/features/portal/domain/portal'

export interface PortalRepositorio {
  obterLavaJato(slug: string): Promise<PortalLavaJato>
  horariosDisponiveis(slug: string, servicoId: string, data: string): Promise<HorariosPortal>
  agendar(
    slug: string,
    servicoId: string,
    data: string,
    hora: string,
    dados: DadosClientePortal,
  ): Promise<RespostaAgendamentoPortal>
}

export const portalSupabase: PortalRepositorio = {
  async obterLavaJato(slug) {
    const { data, error } = await supabase.rpc('portal_lava_jato', { p_slug: slug })
    if (error) throw traduzirErroSupabase(error)
    return esquemaPortal.parse(data)
  },

  async horariosDisponiveis(slug, servicoId, data) {
    const { data: resposta, error } = await supabase.rpc('portal_horarios_disponiveis', {
      p_slug: slug,
      p_servico_id: servicoId,
      p_data: data,
    })
    if (error) throw traduzirErroSupabase(error)
    return esquemaHorarios.parse(resposta)
  },

  async agendar(slug, servicoId, data, hora, dados) {
    const { data: resposta, error } = await supabase.rpc('portal_agendar', {
      p_slug: slug,
      p_servico_id: servicoId,
      p_data: data,
      p_hora: hora,
      p_nome: dados.nome,
      p_telefone: dados.telefone,
      p_placa: dados.placa,
      p_modelo: dados.modelo,
    })
    if (error) throw traduzirErroSupabase(error)
    return esquemaRespostaAgendamento.parse(resposta)
  },
}
