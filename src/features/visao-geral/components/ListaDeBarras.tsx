import type { ReactNode } from 'react'

export interface LinhaDeBarra {
  chave: string
  nome: ReactNode
  valor: number
  detalhe: string
  /** Cor da barra; padrão `wave-deep`. Status usam a própria cor, sempre ao lado do selo. */
  cor?: string
}

/** Ranking em barras horizontais: nome, barra proporcional ao maior e o número escrito ao lado. */
export function ListaDeBarras({ linhas, rotulo }: { linhas: LinhaDeBarra[]; rotulo: string }) {
  const max = Math.max(1, ...linhas.map((l) => l.valor))
  return (
    <ul className="app-lista-barras" aria-label={rotulo}>
      {linhas.map((l) => (
        <li key={l.chave}>
          <span className="app-lista-barras__nome">{l.nome}</span>
          <span className="app-lista-barras__trilho" aria-hidden="true">
            {l.valor > 0 && (
              <span
                className="app-lista-barras__barra"
                style={{ width: `${(l.valor / max) * 100}%`, background: l.cor }}
              />
            )}
          </span>
          <span className="app-lista-barras__valor">{l.detalhe}</span>
        </li>
      ))}
    </ul>
  )
}
