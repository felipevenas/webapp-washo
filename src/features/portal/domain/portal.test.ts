import { describe, expect, it } from 'vitest'
import {
  dataPortalValida,
  esquemaDadosClientePortal,
  esquemaPortal,
  esquemaRespostaAgendamento,
  horaPortalValida,
  linkDeAcompanhamento,
  mensagemErroPortal,
} from '@/features/portal/domain/portal'

describe('portal de agendamento', () => {
  it('valida dados do cliente e normaliza a placa', () => {
    const dados = esquemaDadosClientePortal.parse({
      nome: ' Mariana ',
      telefone: '(81) 99999-0000',
      placa: 'abc-1d23',
      modelo: ' Civic ',
    })
    expect(dados).toEqual({
      nome: 'Mariana',
      telefone: '(81) 99999-0000',
      placa: 'ABC1D23',
      modelo: 'Civic',
    })
    expect(
      esquemaDadosClientePortal.safeParse({
        nome: 'M',
        telefone: '123',
        placa: 'ABC',
        modelo: '',
      }).success,
    ).toBe(false)
  })

  it('valida respostas públicas', () => {
    expect(esquemaPortal.parse({ disponivel: false })).toEqual({ disponivel: false })
    expect(
      esquemaPortal.parse({
        disponivel: true,
        nome: 'Lava Centro',
        slug: 'lava-centro',
        servicos: [
          {
            id: 's1',
            nome: 'Lavagem',
            categoria: 'basico',
            preco_centavos: 3000,
            duracao_minutos: 30,
          },
        ],
      }).disponivel,
    ).toBe(true)
    expect(dataPortalValida('2026-12-17')).toBe(true)
    expect(horaPortalValida('09:30')).toBe(true)
    expect(horaPortalValida('25:00')).toBe(false)
    expect(linkDeAcompanhamento('abc')).toBe('/acompanhar/abc')
    expect(mensagemErroPortal('lotado')).toMatch(/ocupado/i)
    expect(
      esquemaRespostaAgendamento.parse({
        ok: true,
        solicitacao_id: 's1',
        inicio: '2026-12-22T13:00:00Z',
      }).ok,
    ).toBe(true)
  })
})
