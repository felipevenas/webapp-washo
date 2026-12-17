import { useEffect, useRef, useState } from 'react'

/** Popover simples: fecha com Esc (devolvendo o foco ao gatilho) e com clique fora. */
export function usePopover<T extends HTMLElement = HTMLDivElement>() {
  const [aberto, setAberto] = useState(false)
  const raiz = useRef<T>(null)
  const gatilho = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!aberto) return
    const aoClicar = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false)
    }
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setAberto(false)
      gatilho.current?.focus()
    }
    document.addEventListener('pointerdown', aoClicar)
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('pointerdown', aoClicar)
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [aberto])

  return { aberto, setAberto, raiz, gatilho }
}
