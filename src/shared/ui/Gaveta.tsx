import { useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Botao } from '@/shared/ui/Botao'
import { useArmadilhaDeFoco } from '@/shared/hooks/useArmadilhaDeFoco'

interface GavetaProps {
  aberta: boolean
  aoFechar: () => void
  titulo: string
  /** Conteúdo acima do título (placa). */
  topo?: ReactNode
  /** Conteúdo logo abaixo do título (StatusBadge, metadados). */
  aposTitulo?: ReactNode
  rodape?: ReactNode
  children: ReactNode
}

/** Drawer: desliza da direita, Esc e véu fecham, foco vai para o título e fica preso. */
export function Gaveta({
  aberta,
  aoFechar,
  titulo,
  topo,
  aposTitulo,
  rodape,
  children,
}: GavetaProps) {
  const ref = useRef<HTMLElement>(null)
  const refTitulo = useRef<HTMLHeadingElement>(null)
  const idTitulo = useId()
  useArmadilhaDeFoco(ref, aberta, aoFechar, refTitulo)
  if (!aberta) return null

  return createPortal(
    <div className="ws-drawer-host app-sobreposicao">
      <div className="ws-scrim" onClick={aoFechar} />
      <aside
        ref={ref}
        className="ws-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
      >
        <div className="ws-drawer__head">
          <div className="app-gaveta__identidade">
            {topo}
            <h2 id={idTitulo} ref={refTitulo} tabIndex={-1} className="t-subtitle app-sem-margem">
              {titulo}
            </h2>
            {aposTitulo}
          </div>
          <Botao
            variante="fantasma"
            apenasIcone
            icone="fechar"
            aria-label="Fechar"
            onClick={aoFechar}
          />
        </div>
        <div className="ws-drawer__body">{children}</div>
        {rodape && <div className="ws-drawer__foot">{rodape}</div>}
      </aside>
    </div>,
    document.body,
  )
}
