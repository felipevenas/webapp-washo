import { NavLink } from 'react-router-dom'
import { Icone } from '@/shared/ui/Icone'
import { Logo } from '@/shared/ui/Logo'
import { useEhDono, useSessao } from '@/shared/contexts/SessaoContext'
import { iniciais } from '@/shared/utils/texto'
import { useSair } from '@/features/autenticacao/hooks/useAutenticacao'
import { itensDoPapel } from '@/app/navegacao'

interface BarraLateralProps {
  id?: string
  aberta?: boolean
  aoNavegar?: () => void
}

/**
 * Sidebar sólida em azul profundo (nos dois temas): marca no topo, módulos no meio e,
 * presos ao rodapé, o lava-jato e o usuário com o botão de sair.
 */
export function BarraLateral({ id, aberta, aoNavegar }: BarraLateralProps) {
  const { lavaJato, usuario } = useSessao()
  const sair = useSair()
  const ehDono = useEhDono()
  const nome = (usuario?.user_metadata?.nome as string | undefined)?.trim() || usuario?.email || ''

  return (
    <nav
      id={id}
      className={aberta ? 'ws-side app-side is-open' : 'ws-side app-side'}
      aria-label="Principal"
    >
      <div className="ws-side__brand app-side__marca">
        <Logo sobreEscuro />
      </div>

      <div className="app-side__itens">
        {itensDoPapel(ehDono).map((item) => (
          <NavLink key={item.rota} to={item.rota} className="ws-side__item" onClick={aoNavegar}>
            <Icone nome={item.icone} />
            {item.rotulo}
          </NavLink>
        ))}
      </div>

      <div className="app-side__rodape">
        <div className="app-side__conta">
          <span className="app-side__avatar" aria-hidden="true">
            {iniciais(nome)}
          </span>
          <span className="app-side__usuario">
            <b title={nome}>{nome}</b>
            <span title={lavaJato?.nome}>
              {ehDono ? lavaJato?.nome : `Equipe · ${lavaJato?.nome ?? ''}`}
            </span>
          </span>
          <button
            type="button"
            className="app-side__sair"
            aria-label="Sair da conta"
            title="Sair"
            disabled={sair.isPending}
            onClick={() => sair.mutate()}
          >
            <Icone nome="sair" />
          </button>
        </div>
      </div>
    </nav>
  )
}
