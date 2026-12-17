import { useState } from 'react'
import { Segmentado } from '@/shared/ui/Segmentado'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { formatarDiaMes, mesmoDia, nomeDoDia } from '@/shared/utils/datas'
import type { AgendamentoDetalhado } from '@/features/agendamentos/domain/agendamento'
import { ListaDeAgendamentos } from '@/features/agendamentos/components/ListaDeAgendamentos'

interface AgendaDoDiaProps {
  dias: Date[]
  grupos: AgendamentoDetalhado[][]
  agora: Date
  selecionadoId: string | null
  aoAbrir: (id: string) => void
}

/** Mobile (≤ 900 px): a grade vira lista por dia, com o SegmentedControl dos dias da semana. */
export function AgendaDoDia({ dias, grupos, agora, selecionadoId, aoAbrir }: AgendaDoDiaProps) {
  const indiceHoje = dias.findIndex((d) => mesmoDia(d, agora))
  const [dia, setDia] = useState(String(Math.max(indiceHoje, 0)))
  const indice = Number(dia)
  const data = dias[indice]!
  const itens = grupos[indice] ?? []
  const opcoes = dias.map((d, i) => ({ valor: String(i), rotulo: nomeDoDia(d) }))

  return (
    <div className="agenda-dia">
      <Segmentado rotulo="Dia da semana" pequeno opcoes={opcoes} valor={dia} aoMudar={setDia} />
      <h2 className="t-body-strong app-sem-margem">
        {nomeDoDia(data)}, {formatarDiaMes(data)}
        {indice === indiceHoje && ' · hoje'}
      </h2>
      {itens.length === 0 ? (
        <EstadoVazio titulo="Dia livre" texto="Nenhum agendamento neste dia." />
      ) : (
        <ListaDeAgendamentos
          legenda={`Agendamentos de ${formatarDiaMes(data)}`}
          itens={itens}
          selecionadoId={selecionadoId}
          aoAbrir={aoAbrir}
        />
      )}
    </div>
  )
}
