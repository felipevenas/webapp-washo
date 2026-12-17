import type { CSSProperties } from 'react'
import type { CategoriaServico } from '@/shared/api/database.types'
import { ROTULO_DO_STATUS } from '@/shared/ui/StatusBadge'
import { cn } from '@/shared/utils/cn'
import { formatarDiaMes, formatarHora, mesmoDia, nomeDoDia } from '@/shared/utils/datas'
import { fimPrevisto, type AgendamentoDetalhado } from '@/features/agendamentos/domain/agendamento'
import {
  distribuirEmRaias,
  faixaDeHoras,
  horasDaFaixa,
  posicaoDoAgora,
  posicaoNaGrade,
  rotuloDaHora,
  type PosicaoNaGrade,
  type Raia,
} from '@/features/agendamentos/domain/grade'
import './agenda.css'

/** AgendaGrid: a cor do bloco é a categoria do serviço, não o status. */
const CLASSE_DA_CATEGORIA: Record<CategoriaServico, string> = {
  basico: 'ws-event--basic',
  premium: 'ws-event--premium',
  detalhamento: 'ws-event--detail',
}

interface BlocoPosicionado {
  agendamento: AgendamentoDetalhado
  posicao: PosicaoNaGrade
  raia: Raia
}

function estiloDoBloco({ posicao, raia }: BlocoPosicionado): CSSProperties {
  const estilo: CSSProperties = { top: posicao.topo, height: posicao.altura }
  if (raia.total === 1) return estilo
  // Blocos simultâneos dividem a célula, mantendo o respiro lateral do DS.
  const util = '(100% - 2 * var(--space-1))'
  return {
    ...estilo,
    left: `calc(var(--space-1) + ${util} * ${raia.indice} / ${raia.total})`,
    width: `calc(${util} / ${raia.total} - var(--space-1))`,
    right: 'auto',
  }
}

function descricaoDoBloco(a: AgendamentoDetalhado): string {
  const inicio = new Date(a.inicio)
  return [
    `${formatarHora(inicio)} às ${formatarHora(fimPrevisto(a))}`,
    a.servico?.nome ?? 'Serviço removido',
    a.veiculo ? `${a.veiculo.modelo}, placa ${a.veiculo.placa}` : null,
    a.box?.nome,
    a.cliente?.nome,
    ROTULO_DO_STATUS[a.status],
  ]
    .filter(Boolean)
    .join(', ')
}

interface GradeSemanalProps {
  dias: Date[]
  /** Um grupo por dia (índice 0 = segunda), já sem os cancelados. */
  grupos: AgendamentoDetalhado[][]
  agora: Date
  rotulo: string
  aoAbrir: (id: string) => void
  /** Clicar num horário livre abre o formulário já com data e hora. */
  aoAgendarLivre?: (inicio: Date) => void
}

export function GradeSemanal({
  dias,
  grupos,
  agora,
  rotulo,
  aoAbrir,
  aoAgendarLivre,
}: GradeSemanalProps) {
  const faixa = faixaDeHoras(grupos.flat())
  const horas = horasDaFaixa(faixa)
  const indiceHoje = dias.findIndex((d) => mesmoDia(d, agora))
  const linhaAgora = indiceHoje >= 0 ? posicaoDoAgora(agora, faixa) : null

  const porCelula = new Map<string, BlocoPosicionado[]>()
  grupos.forEach((grupo, dia) => {
    const raias = distribuirEmRaias(grupo)
    for (const agendamento of grupo) {
      const posicao = posicaoNaGrade(
        new Date(agendamento.inicio),
        agendamento.duracao_minutos,
        faixa.horaInicial,
      )
      const chave = `${dia}:${posicao.linha}`
      const bloco = {
        agendamento,
        posicao,
        raia: raias.get(agendamento.id) ?? { indice: 0, total: 1 },
      }
      porCelula.set(chave, [...(porCelula.get(chave) ?? []), bloco])
    }
  })

  return (
    <div className="agenda-rolagem">
      <div
        className="ws-agenda agenda-semana"
        role="grid"
        aria-label={`Agenda da semana ${rotulo}`}
      >
        <div role="row" className="agenda-linha">
          <div role="columnheader">
            <span className="ws-sr">Horário</span>
          </div>
          {dias.map((d, i) => (
            <div
              key={d.toISOString()}
              role="columnheader"
              className={cn('ws-agenda__h', i === indiceHoje && 'is-today')}
              aria-current={i === indiceHoje ? 'date' : undefined}
            >
              {nomeDoDia(d)}
              {i === indiceHoje && ' · hoje'}
              <small>{formatarDiaMes(d)}</small>
            </div>
          ))}
        </div>

        {horas.map((hora, linha) => (
          <div key={hora} role="row" className="agenda-linha">
            <div role="rowheader" className="ws-agenda__t">
              {rotuloDaHora(hora)}
            </div>
            {dias.map((d, dia) => {
              const blocos = porCelula.get(`${dia}:${linha}`)
              const hora = horas[linha] ?? 8
              const horarioComercial = hora >= 8 && hora < 18
              const inicioLivre = new Date(
                d.getFullYear(),
                d.getMonth(),
                d.getDate(),
                hora,
                0,
                0,
              )
              return (
                <div key={d.toISOString()} role="gridcell" className="ws-agenda__c">
                  {blocos?.map((bloco) => {
                    const a = bloco.agendamento
                    return (
                      <button
                        key={a.id}
                        type="button"
                        className={cn(
                          'ws-event',
                          CLASSE_DA_CATEGORIA[a.servico?.categoria ?? 'basico'],
                        )}
                        style={estiloDoBloco(bloco)}
                        aria-label={descricaoDoBloco(a)}
                        onClick={() => aoAbrir(a.id)}
                      >
                        <b className="agenda-evento__linha">
                          {a.servico?.nome ?? 'Serviço removido'}
                        </b>
                        <span className="agenda-evento__linha">
                          {a.veiculo?.modelo ?? 'Veículo'}
                          {a.box ? ` · ${a.box.nome}` : ''}
                        </span>
                      </button>
                    )
                  })}
                  {!blocos?.length && horarioComercial && aoAgendarLivre && (
                    <button
                      type="button"
                      className="ws-event ws-event--free"
                      aria-label={`Agendar ${nomeDoDia(d)} às ${rotuloDaHora(hora)}`}
                      onClick={() => aoAgendarLivre(inicioLivre)}
                    >
                      <b>Horário livre</b>
                      <span>+ agendar</span>
                    </button>
                  )}
                  {linhaAgora && dia === indiceHoje && linhaAgora.linha === linha && (
                    <div className="ws-now" style={{ top: linhaAgora.topo }} aria-hidden="true" />
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
