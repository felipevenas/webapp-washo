import { NavLink } from 'react-router-dom'
import { Icone } from '@/shared/ui/Icone'
import { useEhDono } from '@/shared/contexts/SessaoContext'
import { itensDoPapel } from '@/app/navegacao'

interface BarraInferiorProps {
  idMenu: string
  menuAberto: boolean
  aoAbrirMais: () => void
}

/** No mobile a sidebar vira barra inferior: até 4 módulos principais + "Mais" (drawer completo). */
export function BarraInferior({ idMenu, menuAberto, aoAbrirMais }: BarraInferiorProps) {
  const ehDono = useEhDono()
  const itens = itensDoPapel(ehDono).slice(0, 4)

  return (
    <nav className="app-barra-inferior" aria-label="Navegação principal">
      {itens.map((item) => (
        <NavLink key={item.rota} to={item.rota} className="app-barra-inferior__item">
          <Icone nome={item.icone} />
          <span>{item.rotulo}</span>
        </NavLink>
      ))}
      <button
        type="button"
        className="app-barra-inferior__item app-barra-inferior__mais"
        aria-label={menuAberto ? 'Fechar menu completo' : 'Abrir menu completo'}
        aria-expanded={menuAberto}
        aria-controls={idMenu}
        onClick={aoAbrirMais}
      >
        <Icone nome="menu" />
        <span>Mais</span>
      </button>
    </nav>
  )
}
