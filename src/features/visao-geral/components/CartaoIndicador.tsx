import type { ReactNode } from 'react'
import type { NomeIcone } from '@/shared/ui/Icone'
import { KpiCard, Variacao } from '@/shared/ui/KpiCard'

export { Variacao }

interface CartaoIndicadorProps {
  icone: NomeIcone
  rotulo: string
  valor: ReactNode
  rodape?: ReactNode
  para?: string
  /** Mantido por compatibilidade: cards de destaque usam o KpiCard padrão. */
  destaque?: boolean
}

/** Ponte da Visão geral para o KpiCard do Design System. */
export function CartaoIndicador({ destaque = true, ...props }: CartaoIndicadorProps) {
  return <KpiCard {...props} compacto={!destaque} />
}
