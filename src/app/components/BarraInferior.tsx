import { NavLink } from 'react-router-dom'
import { Icone } from '@/shared/ui/Icone'
import { useEhDono } from '@/shared/contexts/SessaoContext'
import { itensDoPapel } from '@/app/navegacao'

/** No mobile a sidebar vira barra inferior com até 5 módulos principais do papel. */
export function BarraInferior() {
  const ehDono = useEhDono()
  const itens = itensDoPapel(ehDono).slice(0, 5)

  return (
    <nav className="app-barra-inferior" aria-label="Navegação principal">
      {itens.map((item) => (
        <NavLink key={item.rota} to={item.rota} className="app-barra-inferior__item">
          <Icone nome={item.icone} />
          <span>{item.rotulo}</span>
        </NavLink>
      ))}
    </nav>
  )
}
