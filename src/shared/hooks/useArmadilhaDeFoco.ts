import { useEffect, type RefObject } from 'react'

/** Sobreposições abertas, da mais antiga para a mais nova: só a do topo reage ao teclado. */
const pilha: symbol[] = []

const FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Prende o foco dentro de `ref` enquanto `ativo`, fecha com Esc e devolve o foco
 * para quem abriu ao fechar (Drawer e ConfirmDialog do Design System).
 */
export function useArmadilhaDeFoco(
  ref: RefObject<HTMLElement | null>,
  ativo: boolean,
  aoEsc: () => void,
  focoInicial?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!ativo) return
    const eu = Symbol('sobreposicao')
    pilha.push(eu)
    const anterior = document.activeElement as HTMLElement | null
    const raiz = ref.current
    ;(focoInicial?.current ?? raiz?.querySelector<HTMLElement>(FOCAVEIS) ?? raiz)?.focus()

    function aoTeclar(e: KeyboardEvent) {
      // Diálogo de confirmação sobre uma gaveta: Esc e Tab pertencem só ao de cima.
      if (pilha[pilha.length - 1] !== eu) return
      if (e.key === 'Escape') {
        e.stopPropagation()
        aoEsc()
        return
      }
      if (e.key !== 'Tab' || !raiz) return
      const itens = Array.from(raiz.querySelectorAll<HTMLElement>(FOCAVEIS))
      if (!itens.length) return
      const primeiro = itens[0]!
      const ultimo = itens[itens.length - 1]!
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault()
        primeiro.focus()
      }
    }

    document.addEventListener('keydown', aoTeclar)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      pilha.splice(pilha.indexOf(eu), 1)
      document.body.style.overflow = overflow
      anterior?.focus?.()
    }
    // aoEsc muda a cada render; só a abertura/fechamento reinicia a armadilha.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo])
}
