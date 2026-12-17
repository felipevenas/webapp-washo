import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import { Icone, type NomeIcone } from '@/shared/ui/Icone'

type Variante = 'primario' | 'secundario' | 'fantasma' | 'perigo'

const CLASSE_DA_VARIANTE: Record<Variante, string> = {
  primario: 'ws-btn--primary',
  secundario: 'ws-btn--secondary',
  fantasma: 'ws-btn--ghost',
  perigo: 'ws-btn--danger',
}

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  pequeno?: boolean
  icone?: NomeIcone
  /** Botão só de ícone: exige `aria-label`. */
  apenasIcone?: boolean
  carregando?: boolean
  children?: ReactNode
}

/** Button do Design System, com o ripple de gota (`data-ripple`). */
export function Botao({
  variante = 'secundario',
  pequeno,
  icone,
  apenasIcone,
  carregando,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: BotaoProps) {
  return (
    <button
      type={type}
      data-ripple
      className={cn(
        'ws-btn',
        CLASSE_DA_VARIANTE[variante],
        pequeno && 'ws-btn--sm',
        apenasIcone && 'ws-btn--icon',
        carregando && 'is-loading',
        className,
      )}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      {...props}
    >
      {icone && !carregando && <Icone nome={icone} />}
      {children}
      {carregando && (
        <span className="ws-foam" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
    </button>
  )
}
