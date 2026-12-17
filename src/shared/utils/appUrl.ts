/**
 * Origem pública para links compartilhados (portal, acompanhamento, WhatsApp).
 * Usa `VITE_APP_URL` quando configurada para o link não sair como localhost em desenvolvimento.
 */
export function origemPublica(): string {
  const configurada = (import.meta.env.VITE_APP_URL as string | undefined)?.trim()
  const origem = configurada || (typeof window !== 'undefined' ? window.location.origin : '')
  return origem.replace(/\/+$/, '')
}

export function montarUrlPublica(caminho: string, origem = origemPublica()): string {
  const base = origem.replace(/\/+$/, '')
  const rota = caminho.startsWith('/') ? caminho : `/${caminho}`
  return `${base}${rota}`
}
