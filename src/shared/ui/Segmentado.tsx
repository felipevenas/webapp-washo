import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '@/shared/utils/cn'

export interface Opcao<T extends string> {
  valor: T
  rotulo: string
}

interface SegmentadoProps<T extends string> {
  opcoes: readonly Opcao<T>[]
  valor: T
  aoMudar: (valor: T) => void
  rotulo: string
  /** `abas` usa o visual ws-tabs (role="tab"); o padrão é a pílula ws-seg. */
  abas?: boolean
  pequeno?: boolean
  /** Em abas: id do painel controlado por cada aba (aria-controls). */
  idPainel?: (valor: T) => string
}

/**
 * SegmentedControl e abas do Design System. O indicador que "escorre como água" é
 * posicionado aqui (mesma lógica de `Washo.slider`, mas controlado pelo React).
 */
export function Segmentado<T extends string>({
  opcoes,
  valor,
  aoMudar,
  rotulo,
  abas,
  pequeno,
  idPainel,
}: SegmentadoProps<T>) {
  const grupo = useRef<HTMLDivElement>(null)
  const [indicador, setIndicador] = useState({ left: 0, width: 0 })

  useLayoutEffect(() => {
    const posicionar = () => {
      const ativo = grupo.current?.querySelector<HTMLButtonElement>(
        `[data-v="${CSS.escape(valor)}"]`,
      )
      if (ativo) setIndicador({ left: ativo.offsetLeft, width: ativo.offsetWidth })
    }
    posicionar()
    void document.fonts?.ready.then(posicionar)
    window.addEventListener('resize', posicionar)
    return () => window.removeEventListener('resize', posicionar)
  }, [valor, opcoes])

  // Abas: setas ←/→, Home e End trocam a aba e movem o foco (padrão WAI-ARIA de tabs).
  function aoTeclar(e: KeyboardEvent<HTMLDivElement>) {
    if (!abas) return
    const atual = opcoes.findIndex((o) => o.valor === valor)
    const proximo =
      e.key === 'ArrowRight'
        ? (atual + 1) % opcoes.length
        : e.key === 'ArrowLeft'
          ? (atual - 1 + opcoes.length) % opcoes.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? opcoes.length - 1
              : -1
    const opcao = opcoes[proximo]
    if (!opcao) return
    e.preventDefault()
    aoMudar(opcao.valor)
    grupo.current
      ?.querySelector<HTMLButtonElement>(`[data-v="${CSS.escape(opcao.valor)}"]`)
      ?.focus()
  }

  return (
    <div
      ref={grupo}
      onKeyDown={aoTeclar}
      className={cn(abas ? 'ws-tabs' : 'ws-seg', pequeno && !abas && 'ws-seg--sm')}
      role={abas ? 'tablist' : 'group'}
      aria-label={rotulo}
    >
      <span className={abas ? 'ws-tabs__bar' : 'ws-seg__thumb'} style={indicador} />
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          data-v={o.valor}
          role={abas ? 'tab' : undefined}
          aria-selected={abas ? o.valor === valor : undefined}
          aria-controls={abas && idPainel ? idPainel(o.valor) : undefined}
          tabIndex={abas && o.valor !== valor ? -1 : undefined}
          aria-pressed={abas ? undefined : o.valor === valor}
          onClick={() => aoMudar(o.valor)}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  )
}
