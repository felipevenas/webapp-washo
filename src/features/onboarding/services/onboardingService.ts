import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type { LavaJatoRow } from '@/shared/api/database.types'
import type { DadosLavaJato } from '@/features/onboarding/domain/lavaJato'

export async function criarLavaJato(dados: DadosLavaJato): Promise<LavaJatoRow> {
  const { data, error } = await supabase.rpc('criar_lava_jato', {
    p_nome: dados.nome,
    p_telefone: dados.telefone || null,
    p_cidade: dados.cidade || null,
  })
  if (error) throw traduzirErroSupabase(error)
  return data
}
