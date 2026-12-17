import { useState } from 'react'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { Segmentado } from '@/shared/ui/Segmentado'
import { CatalogoServicos } from '@/features/estoque/catalogo/components/CatalogoServicos'
import { CatalogoProdutos } from '@/features/estoque/catalogo/components/CatalogoProdutos'

type Aba = 'servicos' | 'produtos'

const ABAS = [
  { valor: 'servicos', rotulo: 'Serviços' },
  { valor: 'produtos', rotulo: 'Produtos' },
] as const satisfies readonly { valor: Aba; rotulo: string }[]

export default function PaginaServicos() {
  const [aba, setAba] = useState<Aba>('servicos')
  const rotuloAba = aba === 'servicos' ? 'Serviços' : 'Produtos'

  return (
    <>
      <CabecalhoPagina
        titulo="Serviços"
        descricao="O que você vende e os produtos que cada serviço consome."
      />
      <Segmentado
        abas
        rotulo="Catálogo"
        opcoes={ABAS}
        valor={aba}
        aoMudar={setAba}
        idPainel={(v) => `painel-${v}`}
      />
      <div
        role="tabpanel"
        id={`painel-${aba}`}
        aria-label={rotuloAba}
        style={{ display: 'grid', gap: 'var(--space-5)' }}
      >
        {aba === 'servicos' ? <CatalogoServicos /> : <CatalogoProdutos />}
      </div>
    </>
  )
}
