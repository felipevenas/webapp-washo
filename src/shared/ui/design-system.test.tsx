import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ItemDeChecklist } from '@/shared/ui/ItemDeChecklist'
import { KpiCard } from '@/shared/ui/KpiCard'
import { NivelDeAgua } from '@/shared/ui/NivelDeAgua'
import { TanqueDeAgua } from '@/shared/ui/TanqueDeAgua'
import { VeiculoCard } from '@/shared/ui/VeiculoCard'

describe('componentes do Design System', () => {
  it('WaterLevel expõe progressbar e estado concluído', () => {
    const { rerender } = render(<NivelDeAgua rotulo="Meta" valor={65} />)
    const barra = screen.getByRole('progressbar', { name: 'Meta' })
    expect(barra).toHaveAttribute('aria-valuenow', '65')
    expect(screen.getByText('65%')).toBeInTheDocument()

    rerender(<NivelDeAgua rotulo="Meta" valor={100} />)
    expect(barra).toHaveAttribute('aria-valuenow', '100')
    expect(barra.parentElement).toHaveClass('ws-level--done')
  })

  it('WaterTank mostra tanque livre ou com placa e nível', () => {
    render(<TanqueDeAgua box="Box 2" nivel={40} />)
    expect(screen.getByRole('img', { name: /Box 2: disponível/ })).toBeInTheDocument()
    expect(screen.getByText('Livre')).toBeInTheDocument()
  })

  it('VehicleCard exibe dados e abre pelo teclado', async () => {
    const abrir = vi.fn()
    render(
      <VeiculoCard
        placa="BRA2E19"
        modelo="Honda Civic"
        cor="prata"
        status="pronto"
        servico="Lavagem completa"
        box="Box 2"
        progresso={100}
        tempo="00:18:42"
        responsavelIniciais="JP"
        aoAbrir={abrir}
      />,
    )
    const card = screen.getByRole('button', { name: /Honda Civic, placa BRA2E19, Pronto/ })
    expect(card).toHaveClass('ws-vcard', 'is-ready')
    expect(screen.getByText('Lavagem completa')).toBeInTheDocument()
    expect(screen.getByText('Box 2')).toBeInTheDocument()
    await userEvent.click(card)
    expect(abrir).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('{Enter}')
    expect(abrir).toHaveBeenCalledTimes(2)
  })

  it('ChecklistItem começa sem seleção e avisa a resposta', async () => {
    const mudar = vi.fn()
    render(
      <ItemDeChecklist
        titulo="Pintura e riscos"
        icone="pincel"
        valor={null}
        aoMudar={mudar}
      />,
    )
    expect(screen.getAllByRole('button').every((b) => b.getAttribute('aria-pressed') === 'false')).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: 'Avaria' }))
    expect(mudar).toHaveBeenCalledWith('avaria')
    expect(screen.getByRole('group', { name: 'Pintura e riscos' })).toBeInTheDocument()
  })

  it('KpiCard mostra rótulo, valor, rodapé e link', () => {
    render(
      <MemoryRouter>
        <KpiCard
          icone="dinheiro"
          rotulo="Faturamento do dia"
          valor="R$ 1.280,00"
          rodape="12 concluídos"
          para="/financeiro"
        />
      </MemoryRouter>,
    )
    const link = screen.getByRole('link', { name: /Faturamento do dia/ })
    expect(link).toHaveAttribute('href', '/financeiro')
    expect(screen.getByText('R$ 1.280,00')).toBeInTheDocument()
    expect(screen.getByText('12 concluídos')).toBeInTheDocument()
  })
})
