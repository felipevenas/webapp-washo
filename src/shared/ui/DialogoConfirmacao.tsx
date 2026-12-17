import { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Botao } from '@/shared/ui/Botao'
import { Icone } from '@/shared/ui/Icone'
import { useArmadilhaDeFoco } from '@/shared/hooks/useArmadilhaDeFoco'

interface DialogoConfirmacaoProps {
  aberto: boolean
  /** Pergunta com o objeto: "Excluir o cliente Mariana Couto?" */
  titulo: string
  /** Consequência concreta. */
  texto: string
  /** Nome da ação destrutiva: "Excluir cliente". */
  rotuloConfirmar: string
  /** Nome da ação segura: "Manter cliente". */
  rotuloCancelar: string
  confirmando?: boolean
  aoConfirmar: () => void
  aoCancelar: () => void
}

/** ConfirmDialog: alertdialog, foco inicial no botão seguro, Esc cancela. */
export function DialogoConfirmacao({
  aberto,
  titulo,
  texto,
  rotuloConfirmar,
  rotuloCancelar,
  confirmando,
  aoConfirmar,
  aoCancelar,
}: DialogoConfirmacaoProps) {
  const ref = useRef<HTMLDivElement>(null)
  const refSeguro = useRef<HTMLButtonElement>(null)
  const idTitulo = useId()
  const idTexto = useId()
  useArmadilhaDeFoco(ref, aberto, aoCancelar, refSeguro)
  if (!aberto) return null

  return createPortal(
    <div className="app-sobreposicao">
      <div className="ws-scrim">
        <div
          ref={ref}
          className="ws-modal"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={idTitulo}
          aria-describedby={idTexto}
        >
          <span className="ws-modal__ico">
            <Icone nome="alerta" />
          </span>
          <h2 className="ws-modal__title" id={idTitulo}>
            {titulo}
          </h2>
          <p className="ws-modal__text" id={idTexto}>
            {texto}
          </p>
          <div className="ws-modal__actions">
            <button
              ref={refSeguro}
              type="button"
              className="ws-btn ws-btn--secondary"
              data-ripple
              onClick={aoCancelar}
            >
              {rotuloCancelar}
            </button>
            <Botao variante="perigo" carregando={confirmando} onClick={aoConfirmar}>
              {rotuloConfirmar}
            </Botao>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
