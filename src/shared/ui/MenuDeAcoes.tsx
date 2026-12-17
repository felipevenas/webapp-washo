import { useEffect, useId, useRef, type KeyboardEvent } from 'react'
import { cn } from '@/shared/utils/cn'
import { Icone, type NomeIcone } from '@/shared/ui/Icone'
import { usePopover } from '@/shared/hooks/usePopover'

export interface AcaoDoMenu {
  rotulo: string
  icone: NomeIcone
  aoSelecionar: () => void
  /** Ação destrutiva: texto e ícone em vermelho. */
  perigo?: boolean
}

interface MenuDeAcoesProps {
  acoes: AcaoDoMenu[]
  /** Nome acessível do botão, ex.: "Mais ações". */
  rotulo?: string
  /** `cima` para rodapés (o menu abre acima do botão). */
  direcao?: 'cima' | 'baixo'
}

/**
 * Menu de ações secundárias (padrão WAI-ARIA menu button): ↑/↓ navegam, Home/End vão às
 * pontas, Enter escolhe, Esc fecha só o menu (não a gaveta) e devolve o foco ao botão.
 */
export function MenuDeAcoes({ acoes, rotulo = 'Mais ações', direcao = 'baixo' }: MenuDeAcoesProps) {
  const { aberto, setAberto, raiz, gatilho } = usePopover<HTMLDivElement>()
  const idMenu = useId()
  const itens = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    if (aberto) itens.current[0]?.focus()
  }, [aberto])

  function fechar() {
    setAberto(false)
    gatilho.current?.focus()
  }

  function aoTeclar(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape' && aberto) {
      e.stopPropagation()
      fechar()
      return
    }
    if (!aberto) return
    const lista = itens.current.filter(Boolean) as HTMLButtonElement[]
    const atual = lista.indexOf(document.activeElement as HTMLButtonElement)
    const ir = (i: number) => {
      e.preventDefault()
      lista[(i + lista.length) % lista.length]?.focus()
    }
    if (e.key === 'ArrowDown') ir(atual + 1)
    else if (e.key === 'ArrowUp') ir(atual - 1)
    else if (e.key === 'Home') ir(0)
    else if (e.key === 'End') ir(lista.length - 1)
    else if (e.key === 'Tab') setAberto(false)
  }

  if (!acoes.length) return null

  return (
    <div className="app-menu" ref={raiz} onKeyDown={aoTeclar}>
      <button
        ref={gatilho}
        type="button"
        className="ws-btn ws-btn--secondary ws-btn--icon"
        aria-label={rotulo}
        title={rotulo}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={aberto ? idMenu : undefined}
        onClick={() => setAberto((v) => !v)}
      >
        <Icone nome="maisOpcoes" />
      </button>
      {aberto && (
        <div
          id={idMenu}
          role="menu"
          aria-label={rotulo}
          className={cn('app-menu__lista', `app-menu__lista--${direcao}`)}
        >
          {acoes.map((a, i) => (
            <button
              key={a.rotulo}
              ref={(el) => {
                itens.current[i] = el
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={cn('app-menu__item', a.perigo && 'app-menu__item--perigo')}
              onClick={() => {
                setAberto(false)
                a.aoSelecionar()
              }}
            >
              <Icone nome={a.icone} />
              {a.rotulo}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
