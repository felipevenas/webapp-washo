import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import { Icone, type NomeIcone } from '@/shared/ui/Icone'
import { Segmentado, type Opcao } from '@/shared/ui/Segmentado'

export type RespostaChecklist = 'ok' | 'avaria' | 'na'

const OPCOES: readonly Opcao<RespostaChecklist>[] = [
  { valor: 'ok', rotulo: 'OK' },
  { valor: 'avaria', rotulo: 'Avaria' },
  { valor: 'na', rotulo: 'N/A' },
]

interface ItemDeChecklistProps {
  titulo: string
  icone: NomeIcone
  /** null/undefined = ainda não respondido (nenhuma opção selecionada). */
  valor: RespostaChecklist | null | undefined
  aoMudar: (valor: RespostaChecklist) => void
  /** Campos extras quando há avaria (observação, foto). */
  children?: ReactNode
}

/** ChecklistItem do Design System: título com ícone e segmentado pequeno OK/Avaria/N/A. */
export function ItemDeChecklist({
  titulo,
  icone,
  valor,
  aoMudar,
  children,
}: ItemDeChecklistProps) {
  return (
    <div className="app-check">
      <div
        className={cn(
          'ws-check',
          valor === 'ok' && 'is-ok',
          valor === 'avaria' && 'is-damage',
        )}
      >
        <span className="ws-check__title">
          <span className="ws-check__ico">
            <Icone nome={icone} />
          </span>
          {titulo}
        </span>
        <Segmentado
          pequeno
          rotulo={titulo}
          opcoes={OPCOES}
          valor={valor ?? ''}
          aoMudar={(v) => {
            if (v) aoMudar(v as RespostaChecklist)
          }}
        />
      </div>
      {children && <div className="app-check__detalhe">{children}</div>}
    </div>
  )
}
