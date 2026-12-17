import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { destinoSeguro } from '@/features/autenticacao/domain/credenciais'
import { useSessao } from '@/shared/contexts/SessaoContext'
import { FoamLoader } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'

function Aguardando() {
  return (
    <div className="app-centro">
      <FoamLoader grande rotulo="Carregando sua sessão" />
    </div>
  )
}

/** Exige login e um lava-jato criado (senão manda para o onboarding). */
export function RotaProtegida() {
  const { carregando, sessao, lavaJato, erro } = useSessao()
  const local = useLocation()
  if (carregando) return <Aguardando />
  if (!sessao) {
    const destino = `${local.pathname}${local.search}`
    return <Navigate to={`/entrar?redirect=${encodeURIComponent(destino)}`} replace />
  }
  if (erro) {
    return (
      <div className="app-centro">
        <EstadoVazio erro titulo="Não foi possível carregar seu lava-jato" texto={erro.message} />
      </div>
    )
  }
  if (!lavaJato) return <Navigate to="/criar-lava-jato" replace />
  return <Outlet />
}

/** Telas só do dono (Visão geral, Serviços, Equipe): o funcionário vai para a Agenda. */
export function RotaDoDono() {
  const { papel } = useSessao()
  if (papel !== 'dono') return <Navigate to="/agenda" replace />
  return <Outlet />
}

/** Tela inicial de cada papel. */
export function Inicio() {
  const { papel } = useSessao()
  return <Navigate to={papel === 'dono' ? '/visao-geral' : '/agenda'} replace />
}

/** Logado e ainda sem lava-jato: só o onboarding. */
export function RotaDeOnboarding() {
  const { carregando, sessao, lavaJato } = useSessao()
  if (carregando) return <Aguardando />
  if (!sessao) return <Navigate to="/entrar" replace />
  if (lavaJato) return <Navigate to="/" replace />
  return <Outlet />
}

/** Telas de login/cadastro: quem já está logado vai para o painel (ou para o `?redirect=`). */
export function RotaPublica() {
  const { carregando, sessao } = useSessao()
  const [parametros] = useSearchParams()
  if (carregando) return <Aguardando />
  if (sessao)
    return (
      <Navigate
        to={destinoSeguro(parametros.get('redirect') ?? '/visao-geral')}
        replace
      />
    )
  return <Outlet />
}
