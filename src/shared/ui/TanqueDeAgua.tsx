import type { CSSProperties } from 'react'
import { cn } from '@/shared/utils/cn'
import { Placa } from '@/shared/ui/Placa'

interface TanqueDeAguaProps {
  /** Nome do box, ex.: "Box 2". */
  box: string
  /** Nível da água, 0 a 100. */
  nivel: number
  /** Placa do veículo; ausente quando o box está livre. */
  placa?: string | null
  /** Texto do rótulo acessível; padrão descreve box, nível e placa. */
  rotuloAcessivel?: string
  className?: string
}

/** WaterTank do Design System: tanque vertical enchendo com ondas e bolhas. */
export function TanqueDeAgua({
  box,
  nivel,
  placa,
  rotuloAcessivel,
  className,
}: TanqueDeAguaProps) {
  const limitado = Math.min(100, Math.max(0, Math.round(Number.isFinite(nivel) ? nivel : 0)))
  const livre = !placa
  const nome =
    rotuloAcessivel ??
    (livre
      ? `${box}: disponível, 0% concluído`
      : `${box}: ${placa}, ${limitado}% concluído`)
  return (
    <div
      className={cn('ws-tank app-tanque', className)}
      style={{ '--level': `${limitado}%` } as CSSProperties}
      role="img"
      aria-label={nome}
    >
      {!livre && limitado > 0 && (
        <div className="ws-tank__water">
          <svg
            className="ws-tank__wave ws-tank__wave--back"
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 6 Q 25 0 50 6 T 100 6 T 150 6 T 200 6 V12 H0 Z" />
          </svg>
          <svg
            className="ws-tank__wave ws-tank__wave--front"
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 6 Q 25 0 50 6 T 100 6 T 150 6 T 200 6 V12 H0 Z" />
          </svg>
          <span className="ws-tank__bubble" style={{ left: '22%', animationDelay: '0ms' }} />
          <span className="ws-tank__bubble" style={{ left: '58%', animationDelay: '900ms' }} />
          <span className="ws-tank__bubble" style={{ left: '78%', animationDelay: '1800ms' }} />
        </div>
      )}
      {livre ? (
        <div className="app-tanque__centro">
          <span className="ws-muted">Livre</span>
        </div>
      ) : (
        <div className="app-tanque__placa">
          <Placa valor={placa} />
        </div>
      )}
    </div>
  )
}
