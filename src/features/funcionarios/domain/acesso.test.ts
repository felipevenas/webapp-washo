import { describe, expect, it } from 'vitest'
import { linkDoConvite, linkDoWhatsApp, mensagemDoConvite, situacaoDoAcesso } from './acesso'

const AGORA = new Date('2026-12-16T12:00:00Z')

describe('situacaoDoAcesso', () => {
  it('prioriza inativo, depois conta, convite válido e sem acesso', () => {
    expect(situacaoDoAcesso({ ativo: false, usuario_id: 'u' }, null, AGORA)).toBe('inativo')
    expect(situacaoDoAcesso({ ativo: true, usuario_id: 'u' }, null, AGORA)).toBe('conta')
    expect(
      situacaoDoAcesso(
        { ativo: true, usuario_id: null },
        { expira_em: '2026-12-17T00:00:00Z' },
        AGORA,
      ),
    ).toBe('convite')
    expect(
      situacaoDoAcesso(
        { ativo: true, usuario_id: null },
        { expira_em: '2026-12-15T00:00:00Z' },
        AGORA,
      ),
    ).toBe('sem-acesso')
  })
})

describe('links do convite', () => {
  it('monta o link e escapa o token', () => {
    expect(linkDoConvite('https://x.app', 'a/b')).toBe('https://x.app/convite/a%2Fb')
  })
  it('usa o telefone brasileiro quando válido', () => {
    expect(linkDoWhatsApp('(71) 99999-0000', 'oi')).toBe('https://wa.me/5571999990000?text=oi')
    expect(linkDoWhatsApp(null, 'oi a')).toBe('https://wa.me/?text=oi%20a')
    expect(linkDoWhatsApp('123', 'oi')).toBe('https://wa.me/?text=oi')
  })
  it('escreve a mensagem com o primeiro nome', () => {
    expect(mensagemDoConvite('Carlos Andrade', 'Bom Banho', 'L')).toMatch(
      /^Oi, Carlos! .*Bom Banho.*: L$/,
    )
  })
})
