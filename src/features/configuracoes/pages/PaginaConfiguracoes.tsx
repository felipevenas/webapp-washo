import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { Segmentado } from '@/shared/ui/Segmentado'
import { SecaoDadosLavaJato } from '@/features/configuracoes/components/SecaoDadosLavaJato'
import { SecaoExpediente } from '@/features/configuracoes/components/SecaoExpediente'
import { SecaoBoxes } from '@/features/configuracoes/components/SecaoBoxes'
import { SecaoConta } from '@/features/configuracoes/components/SecaoConta'

type Aba = 'dados' | 'expediente' | 'boxes' | 'catalogo' | 'conta'

const ABAS = [
  { valor: 'dados', rotulo: 'Dados' },
  { valor: 'expediente', rotulo: 'Expediente' },
  { valor: 'boxes', rotulo: 'Boxes' },
  { valor: 'catalogo', rotulo: 'Catálogo' },
  { valor: 'conta', rotulo: 'Conta' },
] as const satisfies readonly { valor: Aba; rotulo: string }[]

export default function PaginaConfiguracoes() {
  const [aba, setAba] = useState<Aba>('dados')
  const rotuloAba = ABAS.find((a) => a.valor === aba)?.rotulo ?? 'Configurações'

  return (
    <>
      <CabecalhoPagina
        titulo="Configurações"
        descricao="Dados do lava-jato, expediente, boxes, catálogo e sua conta."
      />
      <Segmentado
        abas
        rotulo="Configurações"
        opcoes={ABAS}
        valor={aba}
        aoMudar={setAba}
        idPainel={(valor) => `painel-config-${valor}`}
      />
      <div
        role="tabpanel"
        id={`painel-config-${aba}`}
        aria-label={rotuloAba}
        className="app-painel-config"
      >
        {aba === 'dados' && <SecaoDadosLavaJato />}
        {aba === 'expediente' && <SecaoExpediente />}
        {aba === 'boxes' && <SecaoBoxes />}
        {aba === 'catalogo' && (
          <section className="ws-card app-painel-config__cartao">
            <h2 className="t-subtitle app-sem-margem">Catálogo de serviços e produtos</h2>
            <p className="ws-muted app-sem-margem">
              Cadastre serviços, preços, durações e produtos nas abas Produtos e Serviços e preços
              do Estoque.
            </p>
            <Link to="/estoque" className="ws-btn ws-btn--secondary">
              Abrir Estoque e catálogo
            </Link>
          </section>
        )}
        {aba === 'conta' && <SecaoConta />}
      </div>
    </>
  )
}
