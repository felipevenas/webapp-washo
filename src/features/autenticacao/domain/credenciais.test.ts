import { describe, expect, it } from 'vitest'
import { destinoSeguro, esquemaCadastro } from './credenciais'

describe('destinoSeguro', () => {
  it('aceita caminhos internos', () => {
    expect(destinoSeguro('/clientes?x=1')).toBe('/clientes?x=1')
  })
  it.each([null, '', 'https://mal.com', '//mal.com', '/\\mal.com', '/\t/mal.com', '/\n/mal.com'])(
    'recusa %s',
    (v) => {
      expect(destinoSeguro(v)).toBe('/')
    },
  )
})

describe('esquemaCadastro', () => {
  it('exige senhas iguais', () => {
    const r = esquemaCadastro.safeParse({
      nome: 'Ana',
      email: 'a@b.co',
      senha: '12345678',
      confirmacao: 'x',
    })
    expect(r.success).toBe(false)
  })
  it('normaliza o e-mail', () => {
    const r = esquemaCadastro.parse({
      nome: 'Ana',
      email: ' A@B.CO ',
      senha: '12345678',
      confirmacao: '12345678',
    })
    expect(r.email).toBe('a@b.co')
  })
})
