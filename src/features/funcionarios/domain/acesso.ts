import type { Funcionario } from '@/features/funcionarios/domain/funcionario'

export type SituacaoDoAcesso = 'conta' | 'convite' | 'sem-acesso' | 'inativo'

export interface ConvitePendente {
  expira_em: string
}

/** Em que pé está o acesso do funcionário ao Washô. */
export function situacaoDoAcesso(
  funcionario: Pick<Funcionario, 'ativo' | 'usuario_id'>,
  convite: ConvitePendente | null,
  agora: Date,
): SituacaoDoAcesso {
  if (!funcionario.ativo) return 'inativo'
  if (funcionario.usuario_id) return 'conta'
  if (convite && new Date(convite.expira_em).getTime() > agora.getTime()) return 'convite'
  return 'sem-acesso'
}

export function linkDoConvite(origem: string, token: string): string {
  return `${origem}/convite/${encodeURIComponent(token)}`
}

/**
 * Link do WhatsApp com a mensagem pronta. Com telefone brasileiro (10 ou 11 dígitos) abre a
 * conversa direto; sem telefone, o próprio WhatsApp pede para escolher o contato.
 */
export function linkDoWhatsApp(telefone: string | null, mensagem: string): string {
  const digitos = (telefone ?? '').replace(/\D/g, '')
  const numero = digitos.length === 10 || digitos.length === 11 ? `55${digitos}` : ''
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
}

export function mensagemDoConvite(nome: string, lavaJato: string, link: string): string {
  const primeiroNome = nome.trim().split(/\s+/)[0] ?? nome
  return `Oi, ${primeiroNome}! Você foi convidado para a equipe do ${lavaJato} no Washô. Crie sua senha por este link (vale por 3 dias e só pode ser usado uma vez): ${link}`
}
