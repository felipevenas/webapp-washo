import { Outlet, useLocation } from 'react-router-dom'
import { AlternadorTema } from '@/shared/ui/AlternadorTema'
import { BannerDeAutenticacao } from '@/features/autenticacao/components/BannerDeAutenticacao'

function tituloDoBanner(pathname: string) {
  if (pathname.startsWith('/cadastrar')) {
    return (
      <>
        Seu lava-jato
        <br />
        começa a fluir
      </>
    )
  }
  if (pathname.startsWith('/recuperar-senha')) {
    return (
      <>
        Recupere
        <br />
        seu acesso
      </>
    )
  }
  if (pathname.startsWith('/redefinir-senha')) {
    return (
      <>
        Defina sua
        <br />
        nova senha
      </>
    )
  }
  return (
    <>
      Bom te ver
      <br />
      de novo
    </>
  )
}

/** Autenticação em cartão único: banner de marca + formulário (empilhado no mobile/tablet). */
export function LayoutDeAutenticacao() {
  const { pathname } = useLocation()

  return (
    <div className="app-auth-page">
      <div className="app-auth-page__tema">
        <AlternadorTema />
      </div>
      <main className="app-auth-card">
        <BannerDeAutenticacao titulo={tituloDoBanner(pathname)} />
        <section className="app-auth-panel">
          <Outlet />
        </section>
      </main>
    </div>
  )
}
