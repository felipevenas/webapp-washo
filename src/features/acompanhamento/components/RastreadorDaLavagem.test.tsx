import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { Lavagem } from '@/features/acompanhamento/domain/acompanhamento'
import { RastreadorDaLavagem } from './RastreadorDaLavagem'

const lavagem: Lavagem = {
  status: 'em_lavagem',
  inicio: new Date(2026, 11, 16, 9, 30).toISOString(),
  duracao_minutos: 60,
  agendado_em: new Date(2026, 11, 16, 8).toISOString(),
  em_lavagem_em: new Date(2026, 11, 16, 9, 40).toISOString(),
  finalizacao_em: null,
  pronto_em: null,
  expira_em: null,
  placa: 'BRA2E19',
  modelo: 'Civic',
  servico: 'Lavagem completa',
  lava_jato: 'Lava Rápido Centro',
  lava_jato_slug: 'lava-rapido-centro',
}

describe('RastreadorDaLavagem', () => {
  it('fala do carro, mostra a placa e marca a etapa atual', () => {
    render(<RastreadorDaLavagem lavagem={lavagem} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Seu Civic está na lavagem')
    expect(screen.getByLabelText('Placa BRA2E19')).toBeInTheDocument()

    const atual = screen
      .getAllByRole('listitem')
      .find((li) => li.getAttribute('aria-current') === 'step')
    expect(atual).toHaveClass('ws-step', 'is-now')
    expect(atual).toHaveTextContent('Em lavagem')
    expect(atual).toHaveTextContent('09:40')
  })
})
