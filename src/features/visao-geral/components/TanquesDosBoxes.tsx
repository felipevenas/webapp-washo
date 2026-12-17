import { StatusBadge } from '@/shared/ui/StatusBadge'
import { TanqueDeAgua } from '@/shared/ui/TanqueDeAgua'
import {
  atendimentoAtivoNoBox,
  progressoDoBox,
  type AgendamentoResumo,
  type BoxResumo,
} from '@/features/visao-geral/domain/indicadores'

interface TanquesDosBoxesProps {
  boxes: BoxResumo[]
  agendamentos: AgendamentoResumo[]
  agora: Date
}

/** Um WaterTank por box ativo na Visão geral: ocupação agora, placa e status. */
export function TanquesDosBoxes({ boxes, agendamentos, agora }: TanquesDosBoxesProps) {
  return (
    <div className="app-tanques">
      {boxes.map((box) => {
        const ativo = atendimentoAtivoNoBox(agendamentos, box.id)
        const nivel = ativo ? progressoDoBox(ativo, agora) : 0
        return (
          <article key={box.id} className="ws-card app-tanque-box">
            <div className="app-tanque-box__topo">
              <b>{box.nome}</b>
              <span className="app-tanque-box__nivel">{nivel}%</span>
            </div>
            <TanqueDeAgua
              box={box.nome}
              nivel={nivel}
              placa={ativo?.veiculo?.placa}
              rotuloAcessivel={
                ativo
                  ? `${box.nome}: placa ${ativo.veiculo?.placa ?? '—'}, ${nivel}% concluído`
                  : `${box.nome}: disponível, 0% concluído`
              }
            />
            {ativo ? (
              <StatusBadge status={ativo.status} />
            ) : (
              <span className="ws-status ws-status--ready app-tanque-box__status">
                Disponível
              </span>
            )}
          </article>
        )
      })}
    </div>
  )
}
