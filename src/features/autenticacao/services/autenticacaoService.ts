import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import {
  destinoSeguro,
  type DadosCadastro,
  type DadosEntrar,
} from '@/features/autenticacao/domain/credenciais'

export async function entrar({ email, senha }: DadosEntrar): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) throw traduzirErroSupabase(error)
}

/** Devolve true quando a conta já entra logada (sem confirmação de e-mail). */
export async function cadastrar({
  nome,
  email,
  senha,
  voltarPara = '/criar-lava-jato',
}: DadosCadastro & { voltarPara?: string }): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: { data: { nome }, emailRedirectTo: `${window.location.origin}${destinoSeguro(voltarPara)}` },
  })
  if (error) throw traduzirErroSupabase(error)
  return Boolean(data.session)
}

export async function sair(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw traduzirErroSupabase(error)
}
