import { describe, expect, it } from 'vitest'
import { iniciais } from './texto'

describe('iniciais', () => {
  it.each([
    ['Mariana Couto Lima', 'ML'],
    ['ana', 'AN'],
    ['  ', '?'],
  ])('%s → %s', (nome, esperado) => expect(iniciais(nome)).toBe(esperado))
})
