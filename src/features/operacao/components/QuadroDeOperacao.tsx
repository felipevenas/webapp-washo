import { useState, type DragEvent } from 'react'
import { VeiculoCard } from '@/shared/ui/VeiculoCard'
import { MenuDeAcoes } from '@/shared/ui/MenuDeAcoes'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { iniciais } from '@/shared/utils/texto'
import { cn } from '@/shared/utils/cn'
import {
  COLUNAS_OPERACAO,
  formatarCronometro,
  atrasoEmMinutos,
  podeMoverPara,
  progressoDoAtendimento,
  proximoStatus,
  tempoNoStatusMs,
  tituloDoStatus,
  type AtendimentoOperacao,
  type StatusOperacao,
} from '@/features/operacao/domain/operacao'

interface QuadroDeOperacaoProps {
  grupos: Record<StatusOperacao, AtendimentoOperacao[]>
  agora: Date
  selecionadoId: string | null
  aoAbrir: (id: string) => void
  aoMover: (id: string, destino: StatusOperacao) => void
}

/** OperationBoard do Design System: colunas por status com cards e movimentação de um passo. */
export function QuadroDeOperacao({
  grupos,
  agora,
  selecionadoId,
  aoAbrir,
  aoMover,
}: QuadroDeOperacaoProps) {
  const [arrastandoId, setArrastandoId] = useState<string | null>(null)
  const [colunaAlvo, setColunaAlvo] = useState<StatusOperacao | null>(null)

  const porId = new Map<string, AtendimentoOperacao>(
    Object.values(grupos)
      .flat()
      .map((item) => [item.id, item]),
  )
  const arrastando = arrastandoId ? (porId.get(arrastandoId) ?? null) : null

  function permitidoNaColuna(destino: StatusOperacao): boolean {
    return Boolean(arrastando && podeMoverPara(arrastando, destino))
  }

  function aoArrastarInicio(e: DragEvent<HTMLDivElement>, item: AtendimentoOperacao) {
    const proximo = proximoStatus(item.status)
    if (!proximo || proximo === 'cancelado') {
      e.preventDefault()
      return
    }
    setArrastandoId(item.id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', item.id)
  }

  function aoSoltar(e: DragEvent<HTMLElement>, destino: StatusOperacao) {
    e.preventDefault()
    const id = arrastandoId ?? e.dataTransfer.getData('text/plain')
    const item = id ? porId.get(id) : undefined
    if (item && podeMoverPara(item, destino)) aoMover(item.id, destino)
    setArrastandoId(null)
    setColunaAlvo(null)
  }

  return (
    <div className="app-operacao__quadro" aria-label="Quadro de operação">
      {COLUNAS_OPERACAO.map((coluna) => {
        const itens = grupos[coluna.status]
        const alvoPermitido = permitidoNaColuna(coluna.status)
        return (
          <section
            key={coluna.status}
            className={cn(
              'ws-col app-col',
              colunaAlvo === coluna.status && alvoPermitido && 'app-col--alvo',
            )}
            aria-label={coluna.titulo}
            onDragOver={(e) => {
              if (!alvoPermitido) return
              e.preventDefault()
              e.dataTransfer.dropEffect = 'move'
              setColunaAlvo(coluna.status)
            }}
            onDragLeave={() => setColunaAlvo((atual) => (atual === coluna.status ? null : atual))}
            onDrop={(e) => aoSoltar(e, coluna.status)}
          >
            <div className="ws-col__head app-col__head">
              <StatusBadge status={coluna.status} />
              <span className="ws-col__count" aria-label={`${itens.length} atendimentos`}>
                {itens.length}
              </span>
            </div>
            <div
              className={cn(
                'app-col__cards',
                itens.length > 6 && 'app-col__cards--rolagem',
              )}
            >
              {itens.length === 0 ? (
                <p className="ws-muted app-col__vazio">Nenhum veículo nesta etapa.</p>
              ) : (
                itens.map((item) => {
                  const proximo = proximoStatus(item.status)
                  const responsavel = item.funcionario_nome
                  return (
                    <div
                      key={item.id}
                      className="app-operacao__card-arrastavel"
                      draggable={Boolean(proximo)}
                      onDragStart={(e) => aoArrastarInicio(e, item)}
                      onDragEnd={() => {
                        setArrastandoId(null)
                        setColunaAlvo(null)
                      }}
                    >
                      <VeiculoCard
                        placa={item.veiculo_placa ?? '—'}
                        modelo={item.veiculo_modelo ?? 'Veículo'}
                        cor={item.veiculo_cor}
                        status={item.status}
                        servico={item.servico_nome ?? 'Serviço'}
                        box={item.box_nome}
                        progresso={progressoDoAtendimento(item, agora)}
                        tempo={formatarCronometro(tempoNoStatusMs(item, agora))}
                        atrasoMinutos={atrasoEmMinutos(item, agora)}
                        responsavelIniciais={responsavel ? iniciais(responsavel) : null}
                        responsavelNome={responsavel}
                        selecionado={selecionadoId === item.id}
                        aoAbrir={() => aoAbrir(item.id)}
                        acoes={
                          proximo && proximo !== 'cancelado' ? (
                            <MenuDeAcoes
                              rotulo={`Mover ${item.veiculo_placa ?? 'veículo'}`}
                              acoes={[
                                {
                                  rotulo: tituloDoStatus(proximo),
                                  icone: 'setaDireita',
                                  aoSelecionar: () => aoMover(item.id, proximo as StatusOperacao),
                                },
                              ]}
                            />
                          ) : undefined
                        }
                      />
                    </div>
                  )
                })
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
