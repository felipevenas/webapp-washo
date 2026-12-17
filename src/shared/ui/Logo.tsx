import { cn } from '@/shared/utils/cn'

/** Assinatura provisória: gota aqua + "washô." em Lato Black. */
export function Logo({ sobreEscuro }: { sobreEscuro?: boolean }) {
  return (
    <span className={cn('ws-logo', sobreEscuro && 'ws-logo--on-dark')}>
      <svg className="ws-logo__mark" viewBox="0 0 34 40" aria-hidden="true">
        <path className="drop" d="M17 1c7.5 9 15 16.5 15 24a15 15 0 0 1-30 0C2 17.5 9.5 10 17 1z" />
        <path className="shine" d="M10 26.5a7 7 0 0 0 5 6" />
      </svg>
      <span>
        washô<span className="ws-logo__dot">.</span>
      </span>
    </span>
  )
}
