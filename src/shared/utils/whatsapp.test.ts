import { describe, expect, it } from 'vitest'
import { linkDoWhatsApp, primeiroNome } from './whatsapp'

describe('linkDoWhatsApp', () => {
  it('abre a conversa com telefone brasileiro, com ou sem 55', () => {
    expect(linkDoWhatsApp('(71) 99999-0000', 'oi')).toBe('https://wa.me/5571999990000?text=oi')
    expect(linkDoWhatsApp('+55 71 99999-0000', 'oi')).toBe('https://wa.me/5571999990000?text=oi')
  })
  it('sem telefone válido deixa escolher o contato e codifica a mensagem', () => {
    expect(linkDoWhatsApp(null, 'oi & tchau')).toBe('https://wa.me/?text=oi%20%26%20tchau')
    expect(linkDoWhatsApp('123', 'oi')).toBe('https://wa.me/?text=oi')
  })
})

describe('primeiroNome', () => {
  it('pega só o primeiro nome', () => expect(primeiroNome('  Mariana Couto ')).toBe('Mariana'))
})
