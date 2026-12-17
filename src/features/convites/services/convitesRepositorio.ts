import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import { lerConvite, type Convite } from '@/features/convites/domain/convite'

export interface ConvitesRepositorio {
  ver(token: string): Promise<Convite>
  aceitar(token: string): Promise<void>
}

export const convitesSupabase: ConvitesRepositorio = {
  async ver(token) {
    const { data, error } = await supabase.rpc('ver_convite', { p_token: token })
    if (error) throw traduzirErroSupabase(error)
    return lerConvite(data)
  },
  async aceitar(token) {
    const { error } = await supabase.rpc('aceitar_convite', { p_token: token })
    if (error) throw traduzirErroSupabase(error)
  },
}
