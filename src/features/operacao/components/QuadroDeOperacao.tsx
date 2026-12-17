import { useState, type DragEvent } from 'react'
import { Botao } from '@/shared/ui/Botao'
import { Icone } from '@/shared/ui/Icone'
import { VeiculoCard } from '@/shared/ui/VeiculoCard'
import { MenuDeAcoes } from '@/shared/ui/MenuDeAcoes'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { origemPublica } from '@/shared/utils/appUrl'
import { iniciais } from '@/shared/utils/texto'
import { cn } from '@/shared/utils/cn'
import {
  COLUNAS_OPERACAO,
  acompanhamentoAtivo,
  atrasoEmMinutos,
  destinosPossiveis,
  formatarCronometro,
  podeMoverPara,
  progressoDoAtendimento,
  tempoNoStatusMs,
  whatsappDoAtendimento,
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

/** OperationBoard do Design System: no desktop mostra as 4 colunas; em telas menores, uma por vez. */
export function QuadroDeOperacao({
  grupos,
  agora,
  selecionadoId,
  aoAbrir,
  aoMover,
}: QuadroDeOperacaoProps) {
  const [arrastandoId, setArrastandoId] = useState<string | null>(null)
  const [colunaAlvo, setColunaAlvo] = useState<StatusOperacao | null>(null)
  const [indiceColuna, setIndiceColuna] = useState(0)
  const origem = origemPublica()

  const porId = new Map<string, AtendimentoOperacao>(
    Object.values(grupos)
      .flat()
      .map((item) => [item.id, item]),
  )
  const arrastando = arrastandoId ? (porId.get(arrastandoId) ?? null) : null
  const colunaAtual = COLUNAS_OPERACAO[indiceColuna] ?? {
    status: 'aguardando' as const,
    titulo: 'Aguardando',
  }

  function permitidoNaColuna(destino: StatusOperacao): boolean {
    return Boolean(arrastando && podeMoverPara(arrastando, destino))
  }

  function aoArrastarInicio(e: DragEvent<HTMLDivElement>, item: AtendimentoOperacao) {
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
    <>
      <div className="app-operacao__pager" aria-label="Navegar entre as colunas">
        <Botao
          apenasIcone
          variante="fantasma"
          icone="setaEsquerda"
          aria-label="Coluna anterior"
          disabled={indiceColuna === 0}
          onClick={() => setIndiceColuna((i) => Math.max(0, i - 1))}
        />
        <span className="app-operacao__pager-rotulo" aria-live="polite">
          <StatusBadge status={colunaAtual.status} />
          <span className="t-caption ws-muted">
            {indiceColuna + 1} de {COLUNAS_OPERACAO.length}
          </span>
        </span>
        <Botao
          apenasIcone
          variante="fantasma"
          icone="setaDireita"
          aria-label="Próxima coluna"
          disabled={indiceColuna >= COLUNAS_OPERACAO.length - 1}
          onClick={() =>
            setIndiceColuna((i) => Math.min(COLUNAS_OPERACAO.length - 1, i + 1))
          }
        />
      </div>

      <div className="app-operacao__quadro" aria-label="Quadro de operação">
        {COLUNAS_OPERACAO.map((coluna, indice) => {
          const itens = grupos[coluna.status]
          const alvoPermitido = permitidoNaColuna(coluna.status)
          return (
            <section
              key={coluna.status}
              className={cn(
                'ws-col app-col',
                indice === indiceColuna && 'is-atual',
                colunaAlvo === coluna.status && alvoPermitido && 'app-col--alvo',
              )}
              aria-label={coluna.titulo}
              onDragOver={(e) => {
                if (!alvoPermitido) return
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                setColunaAlvo(coluna.status)
              }}
              onDragLeave={() =>
                setColunaAlvo((atual) => (atual === coluna.status ? null : atual))
              }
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
                    const responsavel = item.funcionario_nome
                    const podeEnviar = acompanhamentoAtivo(item, agora)
                    const destinos = destinosPossiveis(item)
                    return (
                      <div
                        key={item.id}
                        className="app-operacao__card-arrastavel"
                        draggable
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
                            <span className="app-operacao__acoes-card">
                              {podeEnviar && (
                                <a
                                  className="ws-btn ws-btn--ghost ws-btn--icon ws-btn--sm app-operacao__whatsapp"
                                  href={whatsappDoAtendimento(item, origem)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Enviar link de acompanhamento para ${item.cliente_nome ?? 'o cliente'}`}
                                  title="Enviar link de acompanhamento no WhatsApp"
                                >
                                  <Icone nome="whatsapp" pequeno />
                                </a>
                              )}
                              {destinos.length > 0 && (
                                <MenuDeAcoes
                                  rotulo={`Mover ${item.veiculo_placa ?? 'veículo'}`}
                                  acoes={destinos.map((destino) => ({
                                    rotulo: `Mover para ${destino.titulo}`,
                                    icone:
                                      destino.status === 'pronto'
                                        ? 'check'
                                        : COLUNAS_OPERACAO.findIndex(
                                              (c) => c.status === destino.status,
                                            ) >
                                            COLUNAS_OPERACAO.findIndex(
                                              (c) => c.status === item.status,
                                            )
                                          ? 'setaDireita'
                                          : 'setaEsquerda',
                                    aoSelecionar: () => aoMover(item.id, destino.status),
                                  }))}
                                />
                              )}
                            </span>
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
    </>
  )
}
