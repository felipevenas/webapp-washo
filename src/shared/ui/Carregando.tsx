import { useEffect, useState, type CSSProperties } from 'react'
import { cn } from '@/shared/utils/cn'

/** FoamLoader: três bolhas de espuma. */
export function FoamLoader({
  grande,
  rotulo = 'Carregando',
}: {
  grande?: boolean
  rotulo?: string
}) {
  return (
    <span className={cn('ws-foam', grande && 'ws-foam--lg')} role="status" aria-label={rotulo}>
      <i />
      <i />
      <i />
    </span>
  )
}

/** Uma faixa do SqueegeeSkeleton (o rodo passando). */
export function Esqueleto({
  largura,
  altura = 12,
  redondo,
}: {
  largura?: string
  altura?: number
  redondo?: boolean
}) {
  const estilo: CSSProperties = {
    width: largura,
    height: altura,
    borderRadius: redondo ? 999 : undefined,
  }
  return <span className="ws-skeleton" style={estilo} />
}

/**
 * Esqueleto de lista/tabela. Só aparece depois de ~300 ms, para não piscar em respostas
 * rápidas (regra do SqueegeeSkeleton).
 */
export function EsqueletoDeLista({ rotulo, linhas = 5 }: { rotulo: string; linhas?: number }) {
  const [visivel, setVisivel] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setVisivel(true), 300)
    return () => window.clearTimeout(t)
  }, [])
  return (
    <div className="ws-card app-esqueleto" aria-busy="true" aria-label={rotulo}>
      {visivel &&
        Array.from({ length: linhas }, (_, i) => (
          <div key={i} className="app-esqueleto__linha">
            <Esqueleto largura="28px" altura={28} redondo />
            <Esqueleto largura={`${60 - (i % 3) * 12}%`} />
            <Esqueleto largura="18%" altura={10} />
          </div>
        ))}
    </div>
  )
}
