import { useParams } from 'react-router-dom'
import { Botao } from '@/shared/ui/Botao'
import { FoamLoader } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { Logo } from '@/shared/ui/Logo'
import { useAcompanhamento } from '@/features/acompanhamento/hooks/useAcompanhamento'
import { RastreadorDaLavagem } from '@/features/acompanhamento/components/RastreadorDaLavagem'
import '@/features/acompanhamento/components/acompanhamento.css'

/** Rota pública `/acompanhar/:token`: o cliente vê o andamento sem login. */
export default function PaginaAcompanhamento() {
  const { token = '' } = useParams()
  const { data, isPending, isError, refetch, isRefetching } = useAcompanhamento(token)

  return (
    <main className="acomp-pagina">
      {/* O token na URL é a credencial do link: não vai no Referer nem para buscadores. */}
      <meta name="referrer" content="no-referrer" />
      <meta name="robots" content="noindex, nofollow" />
      {isPending ? (
        <div className="app-centro">
          <FoamLoader grande rotulo="Carregando sua lavagem" />
        </div>
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar"
          texto="Verifique a conexão e tente de novo."
          acao={
            <Botao carregando={isRefetching} onClick={() => void refetch()}>
              Tentar de novo
            </Botao>
          }
        />
      ) : data.disponivel ? (
        <RastreadorDaLavagem lavagem={data.lavagem} />
      ) : (
        <div style={{ display: 'grid', gap: 'var(--space-5)', justifyItems: 'center' }}>
          <h1 className="ws-sr">Acompanhamento da lavagem</h1>
          <Logo />
          <EstadoVazio
            titulo="Este link expirou"
            texto="O link de acompanhamento vale até 30 minutos depois de a lavagem ficar pronta. Se precisar, fale com o lava-jato."
          />
        </div>
      )}
    </main>
  )
}
