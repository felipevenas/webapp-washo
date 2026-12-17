import { describe, expect, it } from 'vitest'
import { montarLinkAcompanhamento, situacaoDoLink } from './link'

describe('montarLinkAcompanhamento', () => {
  it('monta a rota pública a partir da origem', () => {
    expect(montarLinkAcompanhamento('https://app.washo.com.br', 'abc123')).toBe(
      'https://app.washo.com.br/acompanhar/abc123',
    )
  })
  it('não duplica a barra final da origem', () => {
    expect(montarLinkAcompanhamento('http://localhost:5173/', 'f0')).toBe(
      'http://localhost:5173/acompanhar/f0',
    )
  })
})

describe('situacaoDoLink', () => {
  const agora = new Date(2026, 11, 16, 10, 0)

  it('sem data de expiração, o link está ativo', () => {
    expect(situacaoDoLink(null, agora)).toEqual({ tipo: 'ativo' })
  })
  it('mostra a hora em que expira', () => {
    expect(situacaoDoLink(new Date(2026, 11, 16, 10, 30).toISOString(), agora)).toEqual({
      tipo: 'expira',
      hora: '10:30',
    })
  })
  it('expira no instante exato', () => {
    expect(situacaoDoLink(agora.toISOString(), agora)).toEqual({ tipo: 'expirado' })
  })
})
