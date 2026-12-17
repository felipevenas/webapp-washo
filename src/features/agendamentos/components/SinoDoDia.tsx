import { useId } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icone } from '@/shared/ui/Icone'
import { PlacaTexto } from '@/shared/ui/Placa'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { FoamLoader } from '@/shared/ui/Carregando'
import { usePopover } from '@/shared/hooks/usePopover'
import { formatarHora, inicioDaSemana } from '@/shared/utils/datas'
import type { AgendamentoDetalhado } from '@/features/agendamentos/domain/agendamento'
import { avisosDoDia } from '@/features/agendamentos/domain/avisos'
import { useAgendamentosDaSemana } from '@/features/agendamentos/hooks/useAgendamentos'

function Item({ a, aoAbrir }: { a: AgendamentoDetalhado; aoAbrir: (id: string) => void }) {
  const hora = formatarHora(new Date(a.status === 'pronto' && a.pronto_em ? a.pronto_em : a.inicio))
  return (
    <li>
      <button type="button" className="app-aviso" onClick={() => aoAbrir(a.id)}>
        <span className="t-timer ws-muted">{hora}</span>
        <span className="app-aviso__texto">
          <span className="t-body-strong">{a.veiculo?.modelo ?? 'Veículo'}</span>
          <span className="t-caption ws-muted">
            {a.veiculo && <PlacaTexto valor={a.veiculo.placa} />} · {a.cliente?.nome ?? '—'}
          </span>
        </span>
        <StatusBadge status={a.status} />
      </button>
    </li>
  )
}

/**
 * Sino da navbar: o que pede atenção hoje (prontos para retirar e aguardando).
 * Usa o mesmo cache da Agenda (semana atual), então atualiza junto com ela.
 */
export function SinoDoDia() {
  const navegar = useNavigate()
  const { aberto, setAberto, raiz, gatilho } = usePopover()
  const idPainel = useId()
  const hoje = new Date()
  const { data, isPending, isError } = useAgendamentosDaSemana(inicioDaSemana(hoje))
  const avisos = avisosDoDia(data ?? [], hoje)

  const abrir = (id: string) => {
    setAberto(false)
    navegar(`/agenda?abrir=${encodeURIComponent(id)}`)
  }

  return (
    <div className="app-popover-raiz" ref={raiz}>
      <button
        ref={gatilho}
        type="button"
        className="ws-btn ws-btn--ghost ws-btn--icon app-sino"
        data-ripple
        aria-label={avisos.total ? `Avisos de hoje: ${avisos.total}` : 'Avisos de hoje'}
        aria-expanded={aberto}
        aria-controls={idPainel}
        onClick={() => setAberto((v) => !v)}
      >
        <Icone nome="sino" />
        {avisos.total > 0 && (
          <span className="app-sino__contador" aria-hidden="true">
            {avisos.total > 9 ? '9+' : avisos.total}
          </span>
        )}
      </button>

      {aberto && (
        <div
          id={idPainel}
          className="app-popover app-popover--direita"
          role="dialog"
          aria-label="Avisos de hoje"
        >
          <div className="app-popover__cabecalho">
            <span className="t-subtitle">Hoje</span>
            <button
              type="button"
              className="ws-btn ws-btn--ghost ws-btn--sm"
              data-ripple
              onClick={() => {
                setAberto(false)
                navegar('/agenda')
              }}
            >
              Ver agenda
            </button>
          </div>
          {isPending ? (
            <div className="app-popover__vazio">
              <FoamLoader rotulo="Carregando avisos" />
            </div>
          ) : isError ? (
            <p className="app-popover__vazio ws-help ws-help--error">
              Não foi possível carregar os avisos.
            </p>
          ) : avisos.total === 0 ? (
            <p className="app-popover__vazio ws-muted">
              Nada pendente hoje. Os carros prontos e aguardando aparecem aqui.
            </p>
          ) : (
            <>
              {avisos.prontos.length > 0 && (
                <section aria-label="Prontos para retirar">
                  <h3 className="t-overline ws-muted app-popover__secao">Prontos para retirar</h3>
                  <ul className="app-popover__lista">
                    {avisos.prontos.map((a) => (
                      <Item key={a.id} a={a} aoAbrir={abrir} />
                    ))}
                  </ul>
                </section>
              )}
              {avisos.aguardando.length > 0 && (
                <section aria-label="Aguardando">
                  <h3 className="t-overline ws-muted app-popover__secao">Aguardando</h3>
                  <ul className="app-popover__lista">
                    {avisos.aguardando.map((a) => (
                      <Item key={a.id} a={a} aoAbrir={abrir} />
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
