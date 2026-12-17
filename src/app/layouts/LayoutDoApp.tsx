import { Suspense, useEffect, useId, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BarraLateral } from '@/app/components/BarraLateral'
import { BarraInferior } from '@/app/components/BarraInferior'
import { BarraSuperior } from '@/app/components/BarraSuperior'
import { FoamLoader } from '@/shared/ui/Carregando'

export function LayoutDoApp() {
  const idMenu = useId()
  const [menuAberto, setMenuAberto] = useState(false)
  const { pathname } = useLocation()

  // Mobile: trocar de página fecha o menu; Esc também.
  useEffect(() => setMenuAberto(false), [pathname])
  useEffect(() => {
    if (!menuAberto) return
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && setMenuAberto(false)
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [menuAberto])

  return (
    <div className="app-shell">
      <a href="#conteudo" className="app-pular">
        Pular para o conteúdo
      </a>
      <BarraLateral id={idMenu} aberta={menuAberto} aoNavegar={() => setMenuAberto(false)} />
      {menuAberto && (
        <div className="app-side__veu" onClick={() => setMenuAberto(false)} aria-hidden="true" />
      )}
      <div className="app-shell__coluna">
        <BarraSuperior
          menuAberto={menuAberto}
          idMenu={idMenu}
          aoAlternarMenu={() => setMenuAberto((v) => !v)}
        />
        <main className="app-shell__principal" id="conteudo" tabIndex={-1}>
          <Suspense
            fallback={
              <div className="app-centro">
                <FoamLoader grande />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
      <BarraInferior />
    </div>
  )
}
