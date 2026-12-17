import { useState } from 'react'
import { Botao } from '@/shared/ui/Botao'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { Icone } from '@/shared/ui/Icone'
import { Placa } from '@/shared/ui/Placa'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import { origemPublica } from '@/shared/utils/appUrl'
import { formatarDiaMes, formatarDuracao, formatarHora } from '@/shared/utils/datas'
import { formatarCentavos } from '@/shared/utils/moeda'
import { mascararTelefone } from '@/shared/utils/telefone'
import {
  mensagemErroExterno,
  whatsappDeConfirmacaoExterna,
  type RespostaAceiteExterno,
  type SolicitacaoExterna,
} from '@/features/agendamentos/domain/solicitacaoExterna'
import {
  useAceitarSolicitacaoExterna,
  useRecusarSolicitacaoExterna,
  useSolicitacoesExternasPendentes,
} from '@/features/agendamentos/hooks/useSolicitacoesExternas'

interface ExternosDaAgendaProps {
  aoAbrirNaAgenda: (agendamentoId: string, inicio: string) => void
}

type Aceite = {
  solicitacao: SolicitacaoExterna
  resposta: Extract<RespostaAceiteExterno, { ok: true }>
}

/** Aba de agendamentos externos: pedidos do portal público aguardando aceite/recusa. */
export function ExternosDaAgenda({ aoAbrirNaAgenda }: ExternosDaAgendaProps) {
  const { data: pendentes = [], isPending, isError, error, refetch } = useSolicitacoesExternasPendentes()
  const aceitar = useAceitarSolicitacaoExterna()
  const recusar = useRecusarSolicitacaoExterna()
  const toast = useToast()
  const origem = origemPublica()
  const [recusando, setRecusando] = useState<SolicitacaoExterna | null>(null)
  const [aceite, setAceite] = useState<Aceite | null>(null)

  function aoAceitar(solicitacao: SolicitacaoExterna) {
    aceitar.mutate(solicitacao.id, {
      onSuccess: (resposta) => {
        if (!resposta.ok) {
          toast.erro('Não foi possível aceitar', mensagemErroExterno(resposta.erro))
          return
        }
        toast.sucesso('Solicitação aceita', 'O agendamento já está na agenda.')
        setAceite({ solicitacao, resposta })
      },
      onError: (e) => toast.erro('Não foi possível aceitar', mensagemDeErro(e)),
    })
  }

  function confirmarRecusa() {
    if (!recusando) return
    recusar.mutate(recusando.id, {
      onSuccess: (resposta) => {
        if (!resposta.ok) {
          toast.erro('Não foi possível recusar', mensagemErroExterno(resposta.erro))
          return
        }
        toast.sucesso('Solicitação recusada', 'O cliente não foi incluído na agenda.')
        setRecusando(null)
      },
      onError: (e) => {
        toast.erro('Não foi possível recusar', mensagemDeErro(e))
        setRecusando(null)
      },
    })
  }

  if (isPending) return <EsqueletoDeLista rotulo="Carregando agendamentos externos" linhas={4} />

  if (isError) {
    return (
      <EstadoVazio
        erro
        titulo="Não foi possível carregar os agendamentos externos"
        texto={mensagemDeErro(error)}
        acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
      />
    )
  }

  return (
    <div className="agenda-externos">
      {aceite && (
        <section className="ws-card app-externo-aceito" aria-live="polite">
          <div className="app-externo-aceito__texto">
            <span className="t-overline ws-muted">Agendamento confirmado</span>
            <h2 className="t-subtitle app-sem-margem">
              {aceite.solicitacao.nome} · {aceite.solicitacao.modelo} ({aceite.solicitacao.placa})
            </h2>
            <p className="ws-muted app-sem-margem">
              {formatarDiaMes(new Date(aceite.resposta.inicio))} às{' '}
              {formatarHora(new Date(aceite.resposta.inicio))} · {aceite.resposta.servico_nome} ·{' '}
              {formatarCentavos(aceite.solicitacao.preco_centavos)}
            </p>
          </div>
          <div className="app-externo-aceito__acoes">
            <Botao
              variante="primario"
              onClick={() => {
                const atual = aceite
                setAceite(null)
                aoAbrirNaAgenda(atual.resposta.agendamento_id, atual.resposta.inicio)
              }}
            >
              Abrir na agenda
            </Botao>
            <a
              className="ws-btn ws-btn--secondary"
              href={whatsappDeConfirmacaoExterna(aceite.resposta, origem)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icone nome="whatsapp" />
              Enviar confirmação no WhatsApp
            </a>
          </div>
        </section>
      )}

      {pendentes.length === 0 ? (
        aceite ? null : (
          <EstadoVazio
            titulo="Nenhum agendamento externo pendente"
            texto="Quando um cliente agendar pelo portal público, o pedido aparece aqui para você aceitar ou recusar."
          />
        )
      ) : (
        <div className="agenda-externos__lista">
          {pendentes.map((s) => {
            const inicio = new Date(s.inicio)
            const aceitandoEsta = aceitar.isPending && aceitar.variables === s.id
            return (
              <article key={s.id} className="ws-card app-externo">
                <header className="app-externo__topo">
                  <span className="app-externo__veiculo">
                    <Placa valor={s.placa} />
                    <strong className="t-body-strong">{s.modelo}</strong>
                  </span>
                  <span className="t-caption ws-muted">Aguardando aprovação</span>
                </header>
                <dl className="app-externo__dados">
                  <div>
                    <dt>Cliente</dt>
                    <dd>
                      {s.nome} · {mascararTelefone(s.telefone)}
                    </dd>
                  </div>
                  <div>
                    <dt>Serviço</dt>
                    <dd>
                      {s.servico?.nome ?? 'Serviço'} · {formatarCentavos(s.preco_centavos)} ·{' '}
                      {formatarDuracao(s.duracao_minutos)}
                    </dd>
                  </div>
                  <div>
                    <dt>Horário pedido</dt>
                    <dd>
                      {formatarDiaMes(inicio)} às {formatarHora(inicio)}
                    </dd>
                  </div>
                  <div>
                    <dt>Recebido</dt>
                    <dd>{formatarHora(new Date(s.criado_em))}</dd>
                  </div>
                </dl>
                <div className="app-externo__acoes">
                  <Botao
                    variante="primario"
                    carregando={aceitandoEsta}
                    disabled={aceitar.isPending || recusar.isPending}
                    onClick={() => aoAceitar(s)}
                  >
                    Aceitar e agendar
                  </Botao>
                  <Botao
                    disabled={aceitar.isPending || recusar.isPending}
                    onClick={() => setRecusando(s)}
                  >
                    Recusar
                  </Botao>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <DialogoConfirmacao
        aberto={Boolean(recusando)}
        titulo={`Recusar a solicitação de ${recusando?.nome ?? 'cliente'}?`}
        texto={`O veículo ${recusando?.placa ?? ''} não será incluído na agenda e o horário volta a ficar livre no portal.`}
        rotuloCancelar="Manter solicitação"
        rotuloConfirmar="Recusar solicitação"
        confirmando={recusar.isPending}
        aoCancelar={() => setRecusando(null)}
        aoConfirmar={confirmarRecusa}
      />
    </div>
  )
}
