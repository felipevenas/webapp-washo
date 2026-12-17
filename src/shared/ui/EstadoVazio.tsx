import type { ReactNode } from 'react'
import { Icone } from '@/shared/ui/Icone'

interface EstadoVazioProps {
  titulo: string
  texto?: string
  acao?: ReactNode
  /** Variante de erro: ícone de alerta no lugar das bolhas. */
  erro?: boolean
  semCartao?: boolean
}

/** EmptyState: bolhas de espuma flutuando, título humano e no máximo uma ação. */
export function EstadoVazio({ titulo, texto, acao, erro, semCartao }: EstadoVazioProps) {
  return (
    <div className={semCartao ? 'ws-empty' : 'ws-card ws-empty'} role={erro ? 'alert' : undefined}>
      {erro ? (
        <span className="ws-modal__ico" aria-hidden="true">
          <Icone nome="alerta" />
        </span>
      ) : (
        <svg className="ws-empty__art" viewBox="0 0 140 104" aria-hidden="true">
          <circle className="b float" cx="58" cy="58" r="34" />
          <circle className="b float" cx="100" cy="40" r="18" />
          <circle className="b float" cx="104" cy="82" r="11" />
          <circle className="b2 float" cx="28" cy="24" r="7" />
          <circle className="b2 float" cx="122" cy="14" r="5" />
          <path className="b2" d="M44 56a14 14 0 0 1 14-14" />
        </svg>
      )}
      <h3 className="ws-empty__title">{titulo}</h3>
      {texto && <p className="ws-empty__text">{texto}</p>}
      {acao}
    </div>
  )
}
