import { Botao } from '@/shared/ui/Botao'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { TanqueDeAgua } from '@/shared/ui/TanqueDeAgua'
import type { AtendimentoOperacao } from '@/features/operacao/domain/operacao'
import { progressoDoAtendimento } from '@/features/operacao/domain/operacao'
import type { BoxDaOperacao } from '@/features/operacao/services/operacaoRepositorio'

interface GradeDeBoxesProps {
  boxes: BoxDaOperacao[]
  atendimentos: AtendimentoOperacao[]
  agora: Date
  aoAbrir: (id: string) => void
}

/** Visão alternativa da Operação: um WaterTank por box ativo do pátio. */
export function GradeDeBoxes({ boxes, atendimentos, agora, aoAbrir }: GradeDeBoxesProps) {
  return (
    <div className="app-boxes">
      {boxes.map((box) => {
        const ativo = atendimentos.find(
          (a) =>
            a.box_id === box.id &&
            (a.status === 'em_lavagem' || a.status === 'finalizacao'),
        )
        const nivel = ativo ? progressoDoAtendimento(ativo, agora) : 0
        return (
          <article key={box.id} className="ws-card app-box-card">
            <div className="app-box-card__topo">
              <b>{box.nome}</b>
              <span className="app-box-card__nivel">{nivel}%</span>
            </div>
            <TanqueDeAgua
              box={box.nome}
              nivel={nivel}
              placa={ativo?.veiculo_placa}
              rotuloAcessivel={
                ativo
                  ? `${box.nome}: placa ${ativo.veiculo_placa ?? 'sem placa'}, ${nivel}% concluído`
                  : `${box.nome}: disponível, 0% concluído`
              }
            />
            <div className="app-box-card__rodape">
              {ativo ? (
                <>
                  <StatusBadge status={ativo.status} />
                  <Botao
                    pequeno
                    variante="secundario"
                    onClick={() => aoAbrir(ativo.id)}
                  >
                    Abrir
                  </Botao>
                </>
              ) : (
                <span className="ws-status ws-status--ready">Disponível</span>
              )}
            </div>
          </article>
        )
      })}
    </div>
  )
}
