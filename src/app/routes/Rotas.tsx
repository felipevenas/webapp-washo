import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { LayoutDoApp } from '@/app/layouts/LayoutDoApp'
import { LayoutDeAutenticacao } from '@/app/layouts/LayoutDeAutenticacao'
import {
  Inicio,
  RotaDeOnboarding,
  RotaDoDono,
  RotaProtegida,
  RotaPublica,
} from '@/app/routes/guards'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { FoamLoader } from '@/shared/ui/Carregando'
import { Suspense } from 'react'

const PaginaEntrar = lazy(() => import('@/features/autenticacao/pages/PaginaEntrar'))
const PaginaCadastro = lazy(() => import('@/features/autenticacao/pages/PaginaCadastro'))
const PaginaRecuperarSenha = lazy(
  () => import('@/features/autenticacao/pages/PaginaRecuperarSenha'),
)
const PaginaRedefinirSenha = lazy(
  () => import('@/features/autenticacao/pages/PaginaRedefinirSenha'),
)
const PaginaCriarLavaJato = lazy(() => import('@/features/onboarding/pages/PaginaCriarLavaJato'))
const PaginaVisaoGeral = lazy(() => import('@/features/visao-geral/pages/PaginaVisaoGeral'))
const PaginaConvite = lazy(() => import('@/features/convites/pages/PaginaConvite'))
const PaginaAgenda = lazy(() => import('@/features/agendamentos/pages/PaginaAgenda'))
const PaginaClientes = lazy(() => import('@/features/clientes/pages/PaginaClientes'))
const PaginaServicos = lazy(() => import('@/features/estoque/catalogo/pages/PaginaServicos'))
const PaginaConfiguracoes = lazy(() => import('@/features/configuracoes/pages/PaginaConfiguracoes'))
const PaginaOperacao = lazy(() => import('@/features/operacao/pages/PaginaOperacao'))
const PaginaCheckin = lazy(() => import('@/features/checkin/pages/PaginaCheckin'))
const PaginaFinanceiro = lazy(() => import('@/features/financeiro/pages/PaginaFinanceiro'))
const PaginaEstoque = lazy(() => import('@/features/estoque/pages/PaginaEstoque'))
const PaginaEquipe = lazy(() => import('@/features/funcionarios/pages/PaginaEquipe'))
const PaginaAcompanhamento = lazy(
  () => import('@/features/acompanhamento/pages/PaginaAcompanhamento'),
)
const PaginaPortalAgendamento = lazy(
  () => import('@/features/portal/pages/PaginaPortalAgendamento'),
)

function Carregando() {
  return (
    <div className="app-centro">
      <FoamLoader grande />
    </div>
  )
}

export function Rotas() {
  return (
    <Suspense fallback={<Carregando />}>
      <Routes>
        {/* Link público do cliente: sem login, sem layout do painel. */}
        <Route path="/acompanhar/:token" element={<PaginaAcompanhamento />} />
        <Route path="/agendar/:slug" element={<PaginaPortalAgendamento />} />

        {/* Convite da equipe: funciona logado ou não. */}
        <Route element={<LayoutDeAutenticacao />}>
          <Route path="/convite/:token" element={<PaginaConvite />} />
          {/* Link de recuperação abre sessão própria, por isso não passa por RotaPublica. */}
          <Route path="/redefinir-senha" element={<PaginaRedefinirSenha />} />
        </Route>

        <Route element={<RotaPublica />}>
          <Route element={<LayoutDeAutenticacao />}>
            <Route path="/entrar" element={<PaginaEntrar />} />
            <Route path="/cadastrar" element={<PaginaCadastro />} />
            <Route path="/recuperar-senha" element={<PaginaRecuperarSenha />} />
          </Route>
        </Route>

        <Route element={<RotaDeOnboarding />}>
          <Route element={<LayoutDeAutenticacao />}>
            <Route path="/criar-lava-jato" element={<PaginaCriarLavaJato />} />
          </Route>
        </Route>

        <Route element={<RotaProtegida />}>
          <Route element={<LayoutDoApp />}>
            <Route index element={<Inicio />} />
            <Route path="/agenda" element={<PaginaAgenda />} />
            <Route path="/operacao" element={<PaginaOperacao />} />
            <Route path="/check-in" element={<PaginaCheckin />} />
            <Route path="/clientes" element={<PaginaClientes />} />
            <Route element={<RotaDoDono />}>
              <Route path="/visao-geral" element={<PaginaVisaoGeral />} />
              <Route path="/servicos" element={<PaginaServicos />} />
              <Route path="/configuracoes" element={<PaginaConfiguracoes />} />
              <Route path="/financeiro" element={<PaginaFinanceiro />} />
              <Route path="/estoque" element={<PaginaEstoque />} />
              <Route path="/equipe" element={<PaginaEquipe />} />
            </Route>
            <Route
              path="*"
              element={
                <EstadoVazio
                  titulo="Página não encontrada"
                  texto="Confira o endereço ou volte pelo menu."
                />
              }
            />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}
