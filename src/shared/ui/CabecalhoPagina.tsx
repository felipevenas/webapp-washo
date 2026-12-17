import type { ReactNode } from 'react'

/** Título da página (estilo `title`) com a ação primária à direita. */
export function CabecalhoPagina({
  titulo,
  descricao,
  acoes,
}: {
  titulo: string
  descricao?: string
  acoes?: ReactNode
}) {
  return (
    <header className="app-cabecalho">
      <div>
        <h1 className="t-title app-sem-margem">{titulo}</h1>
        {descricao && <p className="ws-muted app-sem-margem">{descricao}</p>}
      </div>
      {acoes && <div className="app-cabecalho__acoes">{acoes}</div>}
    </header>
  )
}
