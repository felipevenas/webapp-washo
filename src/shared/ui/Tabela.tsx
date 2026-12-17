import type { ReactNode } from 'react'

export interface Coluna<T> {
  titulo: string
  celula: (item: T) => ReactNode
  /** Valores numéricos: alinhados à direita com números tabulares. */
  numerica?: boolean
  largura?: string
}

interface TabelaProps<T> {
  legenda: string
  colunas: Coluna<T>[]
  itens: T[]
  chave: (item: T) => string
  selecionado?: string | null
  aoAbrir?: (item: T) => void
}

/** DataTable: cabeçalho overline, hover em surface-sunken, linha aberta em foam. */
export function Tabela<T>({
  legenda,
  colunas,
  itens,
  chave,
  selecionado,
  aoAbrir,
}: TabelaProps<T>) {
  return (
    <div className="ws-card ws-table-wrap">
      <table className="ws-table">
        <caption className="ws-sr">{legenda}</caption>
        <thead>
          <tr>
            {colunas.map((c) => (
              <th
                key={c.titulo}
                style={{ textAlign: c.numerica ? 'right' : undefined, width: c.largura }}
              >
                {c.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => {
            const id = chave(item)
            return (
              <tr
                key={id}
                aria-selected={selecionado === id || undefined}
                className={aoAbrir ? 'app-linha-clicavel' : undefined}
                onClick={aoAbrir ? () => aoAbrir(item) : undefined}
                tabIndex={aoAbrir ? 0 : undefined}
                onKeyDown={
                  aoAbrir
                    ? (e) => {
                        // Enter/Espaço na própria linha (não nos botões dentro dela) abre o item.
                        if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' '))
                          return
                        e.preventDefault()
                        aoAbrir(item)
                      }
                    : undefined
                }
              >
                {colunas.map((c) => (
                  <td key={c.titulo} className={c.numerica ? 'num' : undefined}>
                    {c.celula(item)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
