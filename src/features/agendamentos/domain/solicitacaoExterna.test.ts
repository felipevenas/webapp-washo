import { describe, expect, it } from 'vitest'
import {
  esquemaRespostaAceiteExterno,
  mensagemErroExterno,
  whatsappDeConfirmacaoExterna,
} from '@/features/agendamentos/domain/solicitacaoExterna'

describe('solicitação externa', () => {
  it('valida a resposta do aceite e traduz erros', () => {
    const r = esquemaRespostaAceiteExterno.safeParse({
      ok: true,
      agendamento_id: 'a1',
      inicio: '2026-12-22T13:00:00.000Z',
      token: 'b'.repeat(64),
      cliente_nome: 'Ana Paula',
      cliente_telefone: '81999990000',
      veiculo_placa: 'ABC1D23',
      veiculo_modelo: 'Civic',
      servico_nome: 'Lavagem completa',
    })
    expect(r.success).toBe(true)
    expect(mensagemErroExterno('lotado')).toMatch(/cheio/i)
    expect(mensagemErroExterno('outro')).toMatch(/Não foi possível/i)
  })

  it('monta a confirmação do WhatsApp com data, carro e link de acompanhamento', () => {
    const inicio = new Date(2026, 11, 22, 10, 0).toISOString()
    const link = whatsappDeConfirmacaoExterna(
      {
        ok: true,
        agendamento_id: 'a1',
        inicio,
        token: 'c'.repeat(64),
        cliente_nome: 'Ana Paula',
        cliente_telefone: '81999990000',
        veiculo_placa: 'ABC1D23',
        veiculo_modelo: 'Civic',
        servico_nome: 'Lavagem completa',
      },
      'https://app.washo.com.br',
    )
    const texto = decodeURIComponent(link)
    expect(link.startsWith('https://wa.me/5581999990000?text=')).toBe(true)
    expect(texto).toContain('Oi, Ana!')
    expect(texto).toContain('22 dez às 10:00')
    expect(texto).toContain(`https://app.washo.com.br/acompanhar/${'c'.repeat(64)}`)
  })
})
