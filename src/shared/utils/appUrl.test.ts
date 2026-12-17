import { describe, expect, it } from 'vitest'
import { montarUrlPublica } from '@/shared/utils/appUrl'

describe('URL pública', () => {
  it('monta o link sem duplicar a barra final', () => {
    expect(montarUrlPublica('/agendar/lava-barra', 'https://app.washo.com.br/')).toBe(
      'https://app.washo.com.br/agendar/lava-barra',
    )
  })
  it('aceita caminho sem barra inicial', () => {
    expect(montarUrlPublica('acompanhar/abc', 'https://app.washo.com.br')).toBe(
      'https://app.washo.com.br/acompanhar/abc',
    )
  })
})
