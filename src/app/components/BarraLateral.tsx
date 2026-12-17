import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Icone } from '@/shared/ui/Icone'
import { Logo } from '@/shared/ui/Logo'
import { cn } from '@/shared/utils/cn'
import { useEhDono, useSessao } from '@/shared/contexts/SessaoContext'
import { iniciais } from '@/shared/utils/texto'
import { useSair } from '@/features/autenticacao/hooks/useAutenticacao'
import { useAtendimentosDaOperacao } from '@/features/operacao/hooks/useOperacao'
import { usePendentesCheckin } from '@/features/checkin/hooks/useCheckin'
import { itensDoPapel } from '@/app/navegacao'

interface BarraLateralProps {
  id?: string
  aberta?: boolean
  aoNavegar?: () => void
}

const CHAVE_RECOLHIDA = 'washo:sidebar-recolhida'

/**
 * Sidebar em azul profundo: marca, os módulos do Design System na ordem oficial,
 * ondas no rodapé e a conta do usuário. Recolhe para 72 px com tooltip.
 */
export function BarraLateral({ id, aberta, aoNavegar }: BarraLateralProps) {
  const { lavaJato, usuario } = useSessao()
  const sair = useSair()
  const ehDono = useEhDono()
  const { data: atendimentos = [] } = useAtendimentosDaOperacao()
  const { data: pendentes = [] } = usePendentesCheckin()
  const [recolhida, setRecolhida] = useState(() => {
    try {
      return localStorage.getItem(CHAVE_RECOLHIDA) === '1'
    } catch {
      return false
    }
  })
  const nome = (usuario?.user_metadata?.nome as string | undefined)?.trim() || usuario?.email || ''
  const ativosNaOperacao = atendimentos.filter((a) => a.status !== 'cancelado').length

  function alternarRecolhida() {
    setRecolhida((valor) => {
      const novo = !valor
      try {
        localStorage.setItem(CHAVE_RECOLHIDA, novo ? '1' : '0')
      } catch {
        /* armazenamento indisponível: mantém só na sessão */
      }
      return novo
    })
  }

  return (
    <nav
      id={id}
      className={cn(
        'ws-side app-side',
        aberta && 'is-open',
        recolhida && !aberta && 'app-side--recolhida',
      )}
      aria-label="Principal"
    >
      <div className="ws-side__brand app-side__marca">
        <Logo sobreEscuro />
      </div>

      <div className="app-side__itens">
        {itensDoPapel(ehDono).map((item) => {
          const contador =
            item.rota === '/operacao'
              ? ativosNaOperacao
              : item.rota === '/check-in'
                ? pendentes.length
                : 0
          return (
            <NavLink
              key={item.rota}
              to={item.rota}
              className="ws-side__item"
              title={recolhida ? item.rotulo : undefined}
              onClick={aoNavegar}
            >
              <Icone nome={item.icone} />
              <span className="app-side__rotulo">{item.rotulo}</span>
              {contador > 0 && (
                <span className="ws-side__badge" aria-label={`${contador} na fila`}>
                  {contador}
                </span>
              )}
            </NavLink>
          )
        })}
      </div>

      <button
        type="button"
        className="app-side__recolher"
        aria-label={recolhida ? 'Expandir menu' : 'Recolher menu'}
        title={recolhida ? 'Expandir menu' : 'Recolher menu'}
        aria-pressed={recolhida}
        onClick={alternarRecolhida}
      >
        <Icone nome={recolhida ? 'setaDireita' : 'setaEsquerda'} pequeno />
      </button>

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

      <div className="ws-side__waves app-side__ondas" aria-hidden="true">
        <svg
          className="app-side__onda app-side__onda--frente"
          viewBox="0 0 496 90"
          preserveAspectRatio="none"
        >
          <path d="M0 40 Q 31 24 62 40 T 124 40 T 186 40 T 248 40 T 310 40 T 372 40 T 434 40 T 496 40 V90 H0Z" />
        </svg>
        <svg
          className="app-side__onda app-side__onda--tras"
          viewBox="0 0 496 90"
          preserveAspectRatio="none"
        >
          <path d="M0 58 Q 31 44 62 58 T 124 58 T 186 58 T 248 58 T 310 58 T 372 58 T 434 58 T 496 58 V90 H0Z" />
        </svg>
      </div>
    </nav>
  )
}
