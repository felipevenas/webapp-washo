import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type { LavaJatoRow } from '@/shared/api/database.types'
import {
  destinoSeguro,
  type DadosCadastro,
  type DadosCadastroConvite,
  type DadosEntrar,
} from '@/features/autenticacao/domain/credenciais'

export interface ResultadoCadastro {
  entrou: boolean
  usuarioId?: string
  lavaJato?: LavaJatoRow
}

export async function entrar({ email, senha }: DadosEntrar): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) throw traduzirErroSupabase(error)
}

/**
 * Devolve true quando a conta já entra logada (sem confirmação de e-mail).
 * Quando a sessão já existe, cria o lava-jato na sequência com os dados do cadastro.
 */
export async function cadastrar({
  lavaJatoNome,
  nome,
  telefone,
  email,
  senha,
  voltarPara = '/visao-geral',
}: DadosCadastro & { voltarPara?: string }): Promise<ResultadoCadastro> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: {
      data: { nome, telefone, lava_jato_nome: lavaJatoNome },
      emailRedirectTo: `${window.location.origin}${destinoSeguro(voltarPara)}`,
    },
  })
  if (error) throw traduzirErroSupabase(error)
  if (!data.session) return { entrou: false }

  const { data: lavaJato, error: erroLavaJato } = await supabase.rpc('criar_lava_jato', {
    p_nome: lavaJatoNome,
    p_telefone: telefone,
    p_cidade: null,
  })
  if (erroLavaJato) throw traduzirErroSupabase(erroLavaJato)
  return {
    entrou: true,
    usuarioId: data.user?.id,
    lavaJato: lavaJato ?? undefined,
  }
}

/** Cadastro pelo link de convite: cria a conta sem criar lava-jato próprio. */
export async function cadastrarConvite({
  nome,
  email,
  senha,
  voltarPara,
}: DadosCadastroConvite & { voltarPara: string }): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: {
      data: { nome },
      emailRedirectTo: `${window.location.origin}${destinoSeguro(voltarPara)}`,
    },
  })
  if (error) throw traduzirErroSupabase(error)
  return Boolean(data.session)
}

/** Envia o link de redefinição; não revela se o e-mail tem conta. */
export async function solicitarRecuperacaoSenha(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/redefinir-senha`,
  })
  if (error) throw traduzirErroSupabase(error)
}

export async function temSessaoAtiva(): Promise<boolean> {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw traduzirErroSupabase(error)
  return Boolean(data.session)
}

export async function redefinirSenha(senha: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: senha })
  if (error) throw traduzirErroSupabase(error)
}

export async function sair(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw traduzirErroSupabase(error)
}
