import { Placa } from '@/shared/ui/Placa'
import { Icone, type NomeIcone } from '@/shared/ui/Icone'
import { cn } from '@/shared/utils/cn'
import { formatarHora } from '@/shared/utils/datas'
import {
  etapasDaLavagem,
  fraseDaLavagem,
  indiceDaEtapaAtual,
  type Etapa,
  type Lavagem,
} from '@/features/acompanhamento/domain/acompanhamento'
import './acompanhamento.css'

const ICONE_DA_ETAPA: Record<Etapa['chave'], NomeIcone> = {
  chegada: 'calendario',
  em_lavagem: 'gota',
  finalizacao: 'brilho',
  pronto: 'carro',
}

const ESTADO_PARA_LEITOR: Record<Etapa['estado'], string> = {
  feita: 'concluída',
  atual: 'em andamento',
  pendente: 'a seguir',
}

/** WashTracker do DS: cabeçalho com a frase e a placa, e a linha do tempo das etapas. */
export function RastreadorDaLavagem({ lavagem }: { lavagem: Lavagem }) {
  const etapas = etapasDaLavagem(lavagem)
  const atual = indiceDaEtapaAtual(lavagem.status)

  return (
    <article className="ws-phone" aria-labelledby="frase-da-lavagem">
      <header className="ws-phone__hero">
        <span className="ws-muted t-caption">Minha lavagem · {lavagem.lava_jato}</span>
        <h1 id="frase-da-lavagem" className="t-title acomp-hero__frase" aria-live="polite">
          {fraseDaLavagem(lavagem.status, lavagem.modelo)}
        </h1>
        <Placa valor={lavagem.placa} />
        <svg
          className="ws-phone__wave"
          viewBox="0 0 200 12"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 6 Q 25 0 50 6 T 100 6 T 150 6 T 200 6 V12 H0 Z" />
        </svg>
      </header>

      <ol
        className="ws-track app-sem-margem"
        style={{ listStyle: 'none' }}
        aria-label="Etapas da lavagem"
      >
        {etapas.map((etapa, i) => (
          <li
            key={etapa.chave}
            className={cn(
              'ws-step',
              etapa.estado === 'feita' && 'is-done',
              etapa.estado === 'atual' && 'is-now',
            )}
            aria-current={i === atual ? 'step' : undefined}
          >
            <span className="ws-step__dot">
              <Icone
                nome={etapa.estado === 'feita' ? 'check' : ICONE_DA_ETAPA[etapa.chave]}
                pequeno
              />
            </span>
            <div>
              <div className="ws-step__t">
                {etapa.titulo}
                <span className="ws-sr">, {ESTADO_PARA_LEITOR[etapa.estado]}</span>
              </div>
              <div className="ws-step__s">{etapa.detalhe}</div>
            </div>
            <span className="ws-step__time">{etapa.horario ?? '—'}</span>
          </li>
        ))}
      </ol>

      {lavagem.status === 'pronto' && lavagem.expira_em && (
        <p className="t-caption ws-muted acomp-rodape app-sem-margem">
          Este link vale até as {formatarHora(new Date(lavagem.expira_em))}.
        </p>
      )}

      <div className="acomp-cta">
        <a
          className="ws-btn ws-btn--primary"
          href={`/agendar/${encodeURIComponent(lavagem.lava_jato_slug)}`}
        >
          Agendar próxima lavagem
        </a>
      </div>
    </article>
  )
}
