import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AgendamentoDetalhado } from '@/features/agendamentos/domain/agendamento'
import { agruparPorDia, diasDaSemana } from '@/features/agendamentos/domain/grade'
import { GradeSemanal } from './GradeSemanal'

const segunda = new Date(2026, 11, 14)

const agendamento: AgendamentoDetalhado = {
  id: 'a1',
  lava_jato_id: 'l1',
  cliente_id: 'c1',
  veiculo_id: 'v1',
  servico_id: 's1',
  funcionario_id: null,
  box_id: null,
  inicio: new Date(2026, 11, 16, 9, 0).toISOString(),
  status: 'aguardando',
  preco_centavos: 8000,
  duracao_minutos: 120,
  observacoes: null,
  token_acompanhamento: 'f'.repeat(64),
  em_lavagem_em: null,
  finalizacao_em: null,
  pronto_em: null,
  cancelado_em: null,
  link_expira_em: null,
  criado_em: segunda.toISOString(),
  atualizado_em: segunda.toISOString(),
  cliente: { id: 'c1', nome: 'Mariana Couto', telefone: null },
  veiculo: { id: 'v1', placa: 'BRA2E19', modelo: 'Civic', cor: 'prata' },
  servico: { id: 's1', nome: 'Polimento', categoria: 'premium' },
  funcionario: null,
  box: null,
}

describe('GradeSemanal', () => {
  it('mostra a semana como grid e abre o agendamento pelo bloco', async () => {
    const aoAbrir = vi.fn()
    render(
      <GradeSemanal
        dias={diasDaSemana(segunda)}
        grupos={agruparPorDia([agendamento], segunda)}
        agora={new Date(2026, 11, 16, 10, 15)}
        rotulo="14 – 20 dez"
        aoAbrir={aoAbrir}
      />,
    )

    expect(screen.getByRole('grid', { name: 'Agenda da semana 14 – 20 dez' })).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')).toHaveLength(8)
    expect(screen.getByRole('columnheader', { current: 'date' })).toHaveTextContent('Qua · hoje')

    const bloco = screen.getByRole('button', {
      name: /09:00 às 11:00, Polimento, Civic, placa BRA2E19/,
    })
    expect(bloco).toHaveClass('ws-event--premium')
    expect(bloco).toHaveStyle({ height: '104px' })

    await userEvent.click(bloco)
    expect(aoAbrir).toHaveBeenCalledWith('a1')
  })
})
