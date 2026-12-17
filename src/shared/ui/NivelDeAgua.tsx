import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

interface NivelDeAguaProps {
  /** Rótulo visível à esquerda do valor; omita no card compacto. */
  rotulo?: ReactNode
  /** 0 a 100. */
  valor: number
  /** Nome acessível da barra; obrigatório quando não há rótulo visível. */
  rotuloAcessivel?: string
  /** Mostra o percentual em mono ao lado do rótulo (padrão: true com rótulo). */
  mostrarValor?: boolean
  /** Barra de 16 px para metas do dashboard. */
  grande?: boolean
  className?: string
}

/** WaterLevel do Design System: nível d'água com brilho correndo e progressbar acessível. */
export function NivelDeAgua({
  rotulo,
  valor,
  rotuloAcessivel,
  mostrarValor,
  grande,
  className,
}: NivelDeAguaProps) {
  const limitado = Math.min(100, Math.max(0, Math.round(Number.isFinite(valor) ? valor : 0)))
  const concluido = limitado >= 100
  const nome = rotuloAcessivel ?? (typeof rotulo === 'string' ? rotulo : undefined)
  return (
    <div
      className={cn(
        'ws-level',
        grande && 'ws-level--lg',
        concluido && 'ws-level--done',
        className,
      )}
    >
      {rotulo != null && (
        <div className="ws-level__head">
          <span>{rotulo}</span>
          {mostrarValor !== false && <b>{limitado}%</b>}
        </div>
      )}
      <div
        className="ws-level__track"
        role="progressbar"
        aria-valuenow={limitado}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={nome ?? 'Progresso'}
      >
        <div className="ws-level__fill" style={{ '--value': `${limitado}%` } as CSSProperties} />
      </div>
    </div>
  )
}
