import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/shared/utils/cn'
import { Icone, type NomeIcone } from '@/shared/ui/Icone'

const PORCENTAGEM = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })

/**
 * Selo de variação do KpiCard. `menorEMelhor` inverte as cores (cancelamentos, tempo):
 * a seta segue o número, a cor segue o que é bom.
 */
export function Variacao({
  valor,
  menorEMelhor,
}: {
  valor: number | null
  menorEMelhor?: boolean
}) {
  if (valor === null) return null
  if (Math.abs(valor) < 0.005) return <span className="ws-delta app-delta--neutro">= 0%</span>
  const subiu = valor > 0
  const bom = menorEMelhor ? !subiu : subiu
  return (
    <span className={`ws-delta ${bom ? 'ws-delta--up' : 'ws-delta--down'}`}>
      <span aria-hidden="true">{subiu ? '↑' : '↓'}</span>
      <span className="ws-sr">{subiu ? 'Subiu' : 'Caiu'}</span>{' '}
      {PORCENTAGEM.format(Math.abs(valor))}
    </span>
  )
}

interface KpiCardProps {
  icone: NomeIcone
  rotulo: string
  valor: ReactNode
  rodape?: ReactNode
  /** Rota de detalhe: transforma o card em link. */
  para?: string
  /** Variante compacta para painéis secundários. */
  compacto?: boolean
  className?: string
}

/** KpiCard do Design System: bolhas decorativas, rótulo overline, valor grande e rodapé. */
export function KpiCard({ icone, rotulo, valor, rodape, para, compacto, className }: KpiCardProps) {
  const conteudo = (
    <>
      <svg className="ws-kpi__bubbles" viewBox="0 0 96 96" aria-hidden="true">
        <circle cx="62" cy="34" r="22" />
        <circle cx="30" cy="20" r="9" />
        <circle cx="80" cy="70" r="7" />
      </svg>
      <span className="ws-kpi__label">
        <span className="ws-kpi__icon">
          <Icone nome={icone} />
        </span>
        {rotulo}
      </span>
      <span className="ws-kpi__value">{valor}</span>
      {rodape && <span className="ws-kpi__foot">{rodape}</span>}
    </>
  )
  const classes = cn(
    'ws-card ws-kpi app-kpi',
    compacto && 'app-kpi--simples',
    para && 'app-kpi--link',
    className,
  )
  return para ? (
    <Link to={para} className={classes}>
      {conteudo}
    </Link>
  ) : (
    <div className={classes}>{conteudo}</div>
  )
}
