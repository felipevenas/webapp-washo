import { describe, expect, it } from 'vitest'
import {
  agendamentoRapidoParaRpc,
  esquemaAgendamentoRapido,
  inicioSugeridoRapido,
  mensagemErroAgendamentoRapido,
} from '@/features/visao-geral/domain/agendamentoRapido'

describe('agendamento rápido', () => {
  it('valida dados sem exigir e-mail do cliente e normaliza placa/telefone', () => {
    const dados = esquemaAgendamentoRapido.parse({
      servico_id: 's1',
      inicio: '2026-12-17T10:00',
      nome: 'Mariana Couto',
      telefone: '(71) 99999-0000',
      placa: 'abc-1d23',
      modelo: 'Civic',
      cor: 'prata',
      funcionario_id: 'f1',
      observacoes: '',
    })
    expect(dados.placa).toBe('ABC1D23')
    const rpc = agendamentoRapidoParaRpc(dados)
    expect(rpc.p_servico_id).toBe('s1')
    expect(rpc.p_cor).toBe('prata')
    expect(rpc.p_observacoes).toBeNull()
    expect(new Date(rpc.p_inicio).getTime()).toBeGreaterThan(0)
  })

  it('rejeita dados inválidos e traduz erros da RPC', () => {
    const invalido = esquemaAgendamentoRapido.safeParse({
      servico_id: '',
      inicio: '',
      nome: 'M',
      telefone: '123',
      placa: 'ABC',
      modelo: '',
      cor: '',
      funcionario_id: '',
      observacoes: '',
    })
    expect(invalido.success).toBe(false)
    expect(mensagemErroAgendamentoRapido('servico')).toMatch(/Serviço/i)
    expect(mensagemErroAgendamentoRapido('desconhecido')).toMatch(/Não foi possível/i)
  })

  it('sugere a próxima hora cheia para o formulário', () => {
    expect(inicioSugeridoRapido(new Date(2026, 11, 17, 9, 25))).toBe('2026-12-17T10:00')
  })
})
