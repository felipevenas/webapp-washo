import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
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

interface CartaoIndicadorProps {
  icone: NomeIcone
  rotulo: string
  valor: ReactNode
  rodape?: ReactNode
  /** Leva para a tela de detalhe (ex.: Agenda). */
  para?: string
  /** Só os cartões de destaque (Agora no pátio) levam as bolhas de espuma. */
  destaque?: boolean
}

/** KpiCard do Design System: ícone, rótulo overline, valor grande e rodapé de contexto. */
export function CartaoIndicador({
  icone,
  rotulo,
  valor,
  rodape,
  para,
  destaque,
}: CartaoIndicadorProps) {
  const conteudo = (
    <>
      {destaque && (
        <svg className="ws-kpi__bubbles" viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="62" cy="34" r="22" />
          <circle cx="30" cy="20" r="9" />
          <circle cx="80" cy="70" r="7" />
        </svg>
      )}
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
  return para ? (
    <Link
      to={para}
      className={`ws-card ws-kpi app-kpi app-kpi--link${destaque ? '' : ' app-kpi--simples'}`}
    >
      {conteudo}
    </Link>
  ) : (
    <div className={`ws-card ws-kpi app-kpi${destaque ? '' : ' app-kpi--simples'}`}>{conteudo}</div>
  )
}
