import { formatarHora } from '@/shared/utils/datas'

/** URL pública que o cliente abre sem login. */
export function montarLinkAcompanhamento(origem: string, token: string): string {
  return `${origem.replace(/\/+$/, '')}/acompanhar/${encodeURIComponent(token)}`
}

export type SituacaoDoLink =
  { tipo: 'ativo' } | { tipo: 'expira'; hora: string } | { tipo: 'expirado' }

/**
 * O banco preenche `link_expira_em` quando a lavagem fica pronta (+30 min) ou é cancelada (agora).
 * Sem data, o link vale até lá.
 */
export function situacaoDoLink(linkExpiraEm: string | null, agora: Date): SituacaoDoLink {
  if (!linkExpiraEm) return { tipo: 'ativo' }
  const expira = new Date(linkExpiraEm)
  if (expira.getTime() <= agora.getTime()) return { tipo: 'expirado' }
  return { tipo: 'expira', hora: formatarHora(expira) }
}
