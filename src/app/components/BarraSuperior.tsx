import { Link, useLocation } from 'react-router-dom'
import { Icone } from '@/shared/ui/Icone'
import { AlternadorTema } from '@/shared/ui/AlternadorTema'
import { useSessao } from '@/shared/contexts/SessaoContext'
import { BuscaGlobal } from '@/features/busca/components/BuscaGlobal'
import { SinoDoDia } from '@/features/agendamentos/components/SinoDoDia'
import { itemDaRota } from '@/app/navegacao'

interface BarraSuperiorProps {
  menuAberto: boolean
  idMenu: string
  aoAlternarMenu: () => void
}

/** Navbar: migalhas à esquerda, busca global no centro, avisos e tema à direita. */
export function BarraSuperior({ menuAberto, idMenu, aoAlternarMenu }: BarraSuperiorProps) {
  const { pathname } = useLocation()
  const { lavaJato } = useSessao()
  const pagina = itemDaRota(pathname)

  return (
    <header className="app-topo">
      <div className="app-topo__esquerda">
        <button
          type="button"
          className="ws-btn ws-btn--ghost ws-btn--icon app-topo__menu"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          aria-controls={idMenu}
          onClick={aoAlternarMenu}
        >
          <Icone nome={menuAberto ? 'fechar' : 'menu'} />
        </button>
        <nav aria-label="Você está em" className="app-migalhas">
          <ol>
            <li>
              <Link to="/" className="app-migalhas__raiz" title={lavaJato?.nome}>
                {lavaJato?.nome ?? 'Início'}
              </Link>
            </li>
            {pagina && (
              <li>
                <Icone nome="setaDireita" pequeno />
                <span aria-current="page">{pagina.rotulo}</span>
              </li>
            )}
          </ol>
        </nav>
      </div>

      <div className="app-topo__centro">
        <BuscaGlobal />
      </div>

      <div className="app-topo__direita">
        <SinoDoDia />
        <AlternadorTema />
      </div>
    </header>
  )
}
