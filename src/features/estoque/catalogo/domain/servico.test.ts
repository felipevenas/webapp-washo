import { describe, expect, it } from 'vitest'
import { esquemaServico, servicoParaBanco, servicoParaFormulario, type Servico } from './servico'

const base = {
  nome: 'Lavagem completa',
  descricao: '',
  categoria: 'basico',
  preco: '80',
  duracao: '50',
  ativo: true,
} as const

describe('esquemaServico', () => {
  it('converte preço e duração e transforma vazios em null', () => {
    const r = esquemaServico.parse({ ...base, nome: '  Lavagem completa ', preco: 'R$ 1.280,50' })
    expect(servicoParaBanco(r)).toEqual({
      nome: 'Lavagem completa',
      descricao: null,
      categoria: 'basico',
      preco_centavos: 128050,
      duracao_minutos: 50,
      ativo: true,
    })
  })
  it('aceita serviço gratuito', () => {
    expect(esquemaServico.parse({ ...base, preco: '0' }).preco).toBe(0)
  })
  it.each([
    ['preço vazio', { preco: '' }],
    ['preço não numérico', { preco: 'abc' }],
    ['preço negativo', { preco: '-10' }],
    ['preço acima do limite', { preco: '1.000.000,01' }],
    ['duração abaixo de 5 min', { duracao: '4' }],
    ['duração acima de 24 h', { duracao: '1441' }],
    ['duração fracionada', { duracao: '30,5' }],
    ['categoria desconhecida', { categoria: 'luxo' }],
    ['nome curto', { nome: 'L' }],
  ])('recusa %s', (_caso, campos) => {
    expect(esquemaServico.safeParse({ ...base, ...campos }).success).toBe(false)
  })
})

describe('servicoParaFormulario', () => {
  it('volta o preço para texto de edição', () => {
    const servico: Servico = {
      id: '1',
      lava_jato_id: 'lj',
      nome: 'Polimento',
      descricao: null,
      categoria: 'detalhamento',
      preco_centavos: 45000,
      duracao_minutos: 180,
      ativo: false,
      criado_em: '',
      atualizado_em: '',
    }
    expect(servicoParaFormulario(servico)).toEqual({
      nome: 'Polimento',
      descricao: '',
      categoria: 'detalhamento',
      preco: '450,00',
      duracao: '180',
      ativo: false,
    })
  })
  it('começa ativo e na categoria básica quando é novo', () => {
    expect(servicoParaFormulario(null)).toMatchObject({
      categoria: 'basico',
      ativo: true,
      preco: '',
    })
  })
})
