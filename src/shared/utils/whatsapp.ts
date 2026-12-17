/**
 * Link "clique para conversar" do WhatsApp (wa.me) com a mensagem pronta, sem integração.
 * Com telefone brasileiro (10 ou 11 dígitos, com ou sem 55) abre a conversa direto; sem
 * telefone válido, o WhatsApp pede para escolher o contato.
 */
export function linkDoWhatsApp(telefone: string | null | undefined, mensagem: string): string {
  let digitos = (telefone ?? '').replace(/\D/g, '')
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55'))
    digitos = digitos.slice(2)
  const numero = digitos.length === 10 || digitos.length === 11 ? `55${digitos}` : ''
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`
}

export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? nome
}
