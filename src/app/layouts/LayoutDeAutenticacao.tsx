import { Outlet } from 'react-router-dom'
import { Logo } from '@/shared/ui/Logo'
import { AlternadorTema } from '@/shared/ui/AlternadorTema'
import { PainelDeMarca } from '@/features/autenticacao/components/PainelDeMarca'

/** Autenticação dividida ao meio: marca à esquerda, formulário à direita (só o formulário no celular). */
export function LayoutDeAutenticacao() {
  return (
    <div className="app-auth">
      <PainelDeMarca />
      <div className="app-auth__lado">
        <div className="app-auth__topo">
          <span className="app-auth__logo-movel">
            <Logo />
          </span>
          <AlternadorTema />
        </div>
        <main className="app-auth__principal">
          <div className="app-auth__formulario">
            <Outlet />
          </div>
        </main>
        <p className="t-caption ws-muted app-auth__rodape">
          Ambiente protegido · seus dados ficam só com o seu lava-jato
        </p>
      </div>
    </div>
  )
}
