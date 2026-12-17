import { describe, expect, it } from 'vitest'
import {
  destinoSeguro,
  esquemaCadastro,
  esquemaRecuperarSenha,
  esquemaRedefinirSenha,
} from './credenciais'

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
  it('exige aceite e telefone válido', () => {
    const semAceite = esquemaCadastro.safeParse({
      lavaJatoNome: 'Lava Barra',
      nome: 'Ana',
      telefone: '(71) 99999-0000',
      email: 'a@b.co',
      senha: '12345678',
      aceite: false,
    })
    expect(semAceite.success).toBe(false)
    const telefoneInvalido = esquemaCadastro.safeParse({
      lavaJatoNome: 'Lava Barra',
      nome: 'Ana',
      telefone: '123',
      email: 'a@b.co',
      senha: '12345678',
      aceite: true,
    })
    expect(telefoneInvalido.success).toBe(false)
  })
  it('normaliza o e-mail e aceita os dados completos', () => {
    const r = esquemaCadastro.parse({
      lavaJatoNome: ' Lava Barra ',
      nome: 'Ana',
      telefone: '(71) 99999-0000',
      email: ' A@B.CO ',
      senha: '12345678',
      aceite: true,
    })
    expect(r.email).toBe('a@b.co')
    expect(r.lavaJatoNome).toBe('Lava Barra')
  })
})

describe('recuperação de senha', () => {
  it('normaliza o e-mail e recusa e-mail inválido', () => {
    expect(esquemaRecuperarSenha.parse({ email: ' A@B.CO ' }).email).toBe('a@b.co')
    expect(esquemaRecuperarSenha.safeParse({ email: 'invalido' }).success).toBe(false)
  })
  it('exige senhas iguais e ao menos 8 caracteres', () => {
    expect(
      esquemaRedefinirSenha.safeParse({ senha: '12345678', confirmacao: 'x' }).success,
    ).toBe(false)
    expect(
      esquemaRedefinirSenha.safeParse({ senha: 'curta', confirmacao: 'curta' }).success,
    ).toBe(false)
    expect(
      esquemaRedefinirSenha.safeParse({ senha: '12345678', confirmacao: '12345678' }).success,
    ).toBe(true)
  })
})
