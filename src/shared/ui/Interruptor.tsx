import { useId } from 'react'

interface InterruptorProps {
  rotulo: string
  ajuda: string
  ativo: boolean
  aoMudar: (ativo: boolean) => void
}

/** Switch liga/desliga com o mesmo trilho do ThemeToggle (`ws-toggle`), rótulo e ajuda visíveis. */
export function Interruptor({ rotulo, ajuda, ativo, aoMudar }: InterruptorProps) {
  const idRotulo = useId()
  const idAjuda = useId()
  return (
    <div className="ws-field">
      <div className="ws-toggle-row">
        <button
          type="button"
          className="ws-toggle"
          role="switch"
          aria-checked={ativo}
          aria-labelledby={idRotulo}
          aria-describedby={idAjuda}
          onClick={() => aoMudar(!ativo)}
        >
          <span className="ws-toggle__knob" />
        </button>
        <span id={idRotulo}>{rotulo}</span>
      </div>
      <span id={idAjuda} className="ws-help">
        {ajuda}
      </span>
    </div>
  )
}
