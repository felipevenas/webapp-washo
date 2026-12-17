import { Tabela, type Coluna } from '@/shared/ui/Tabela'
import { PlacaTexto } from '@/shared/ui/Placa'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { Botao } from '@/shared/ui/Botao'
import { formatarCentavos } from '@/shared/utils/moeda'
import { formatarDiaMes, formatarHora, nomeDoDia } from '@/shared/utils/datas'
import type { AgendamentoDetalhado } from '@/features/agendamentos/domain/agendamento'
import './agenda.css'

interface ListaDeAgendamentosProps {
  legenda: string
  itens: AgendamentoDetalhado[]
  /** Na lista da semana a coluna de horário mostra também o dia. */
  mostrarDia?: boolean
  selecionadoId: string | null
  aoAbrir: (id: string) => void
}

/** Visão "Lista" da agenda (DataTable), também usada por dia no mobile. */
export function ListaDeAgendamentos({
  legenda,
  itens,
  mostrarDia,
  selecionadoId,
  aoAbrir,
}: ListaDeAgendamentosProps) {
  const colunas: Coluna<AgendamentoDetalhado>[] = [
    {
      titulo: 'Horário',
      largura: mostrarDia ? '140px' : '88px',
      celula: (a) => {
        const inicio = new Date(a.inicio)
        return (
          <span>
            {mostrarDia && (
              <span className="ws-muted">{`${nomeDoDia(inicio)} ${formatarDiaMes(inicio)} · `}</span>
            )}
            <span className="agenda-hora">{formatarHora(inicio)}</span>
          </span>
        )
      },
    },
    { titulo: 'Placa', celula: (a) => (a.veiculo ? <PlacaTexto valor={a.veiculo.placa} /> : '—') },
    {
      titulo: 'Cliente',
      celula: (a) => <span className="t-body-strong">{a.cliente?.nome ?? '—'}</span>,
    },
    { titulo: 'Serviço', celula: (a) => a.servico?.nome ?? '—' },
    { titulo: 'Status', celula: (a) => <StatusBadge status={a.status} /> },
    { titulo: 'Valor', numerica: true, celula: (a) => formatarCentavos(a.preco_centavos) },
    {
      titulo: 'Ações',
      largura: '64px',
      celula: (a) => (
        <div className="app-acoes-linha" onClick={(e) => e.stopPropagation()}>
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="setaDireita"
            aria-label={`Abrir agendamento das ${formatarHora(new Date(a.inicio))}${a.veiculo ? `, placa ${a.veiculo.placa}` : ''}`}
            onClick={() => aoAbrir(a.id)}
          />
        </div>
      ),
    },
  ]

  return (
    <Tabela
      legenda={legenda}
      colunas={colunas}
      itens={itens}
      chave={(a) => a.id}
      selecionado={selecionadoId}
      aoAbrir={(a) => aoAbrir(a.id)}
    />
  )
}
