import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import {
  interpretarResposta,
  type Acompanhamento,
} from '@/features/acompanhamento/domain/acompanhamento'

/** Leitura pública (sem login) do andamento da lavagem, pelo token do link. */
export interface AcompanhamentoService {
  buscar(token: string): Promise<Acompanhamento>
}

export const acompanhamentoSupabase: AcompanhamentoService = {
  async buscar(token) {
    const { data, error } = await supabase.rpc('acompanhar_lavagem', { p_token: token })
    if (error) throw traduzirErroSupabase(error)
    return interpretarResposta(data)
  },
}
