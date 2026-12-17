import { useId, useState, type ReactNode } from 'react'
import { Icone } from '@/shared/ui/Icone'

export interface Barra {
  chave: string
  rotulo: string
  rotuloCompleto: string
  valor: number
  valorFormatado: string
}

interface GraficoDeBarrasProps {
  titulo: string
  barras: Barra[]
  /** Formata os valores do eixo. */
  formatarEixo: (v: number) => string
  /** Nome da medida na tabela ("Faturamento", "Lavagens"). */
  medida: string
  vazio: string
  /** Controles extras no cabeçalho (ex.: trocar a medida). */
  acoes?: ReactNode
}

/** Arredonda o topo do eixo para um número "redondo" (1, 2, 2,5 ou 5 × 10ⁿ). */
function topoDoEixo(max: number): number {
  if (max <= 0) return 1
  const base = 10 ** Math.floor(Math.log10(max))
  const passo = [1, 2, 2.5, 5, 10].find((m) => m * base >= max)!
  return passo * base
}

/**
 * Barras verticais de uma série só (cor `wave-deep`, validada nos dois temas). Dica ao passar o
 * mouse, rótulo direto só na maior barra e uma visão em tabela para leitor de tela e conferência.
 */
export function GraficoDeBarras({
  titulo,
  barras,
  formatarEixo,
  medida,
  vazio,
  acoes,
}: GraficoDeBarrasProps) {
  const [emTabela, setEmTabela] = useState(false)
  const idTitulo = useId()
  const max = Math.max(0, ...barras.map((b) => b.valor))
  const topo = topoDoEixo(max)
  const maior = barras.find((b) => b.valor === max && max > 0)
  const total = barras.reduce((s, b) => s + b.valor, 0)
  const pular = barras.length > 14 ? Math.ceil(barras.length / 8) : 1

  return (
    <section className="ws-card app-painel" aria-labelledby={idTitulo}>
      <header className="app-painel__cabecalho">
        <h2 id={idTitulo} className="t-subtitle app-sem-margem">
          {titulo}
        </h2>
        <div className="app-painel__acoes">
          {acoes}
          <button
            type="button"
            className="ws-btn ws-btn--ghost ws-btn--sm"
            aria-pressed={emTabela}
            onClick={() => setEmTabela((v) => !v)}
          >
            <Icone nome={emTabela ? 'tendencia' : 'tabela'} />
            {emTabela ? 'Ver gráfico' : 'Ver tabela'}
          </button>
        </div>
      </header>

      {total === 0 ? (
        <p className="ws-muted app-painel__vazio">{vazio}</p>
      ) : emTabela ? (
        <div className="app-painel__rolagem">
          <table className="ws-table">
            <caption className="ws-sr">{titulo}</caption>
            <thead>
              <tr>
                <th scope="col">Quando</th>
                <th scope="col" className="num">
                  {medida}
                </th>
              </tr>
            </thead>
            <tbody>
              {barras.map((b) => (
                <tr key={b.chave}>
                  <td>{b.rotuloCompleto}</td>
                  <td className="num">{b.valorFormatado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className="app-grafico"
          role="img"
          aria-label={`${titulo}. Maior valor: ${maior?.valorFormatado} em ${maior?.rotuloCompleto}. Use "Ver tabela" para todos os valores.`}
        >
          <div className="app-grafico__eixo" aria-hidden="true">
            {[topo, topo / 2, 0].map((v) => (
              <span key={v}>{formatarEixo(v)}</span>
            ))}
          </div>
          <div className="app-grafico__plano" aria-hidden="true">
            <div className="app-grafico__grade">
              <span />
              <span />
              <span />
            </div>
            <div
              className="app-grafico__colunas"
              style={{ gridTemplateColumns: `repeat(${barras.length}, minmax(0, 1fr))` }}
            >
              {barras.map((b, i) => (
                <div key={b.chave} className="app-grafico__coluna">
                  <div className="app-grafico__trilho">
                    {b === maior && <span className="app-grafico__rotulo">{b.valorFormatado}</span>}
                    {b.valor > 0 && (
                      <span
                        className="app-grafico__barra"
                        style={{ height: `${(b.valor / topo) * 100}%` }}
                      />
                    )}
                  </div>
                  <span className="app-grafico__x">{i % pular === 0 ? b.rotulo : ''}</span>
                  <span className="app-grafico__dica">
                    <b>{b.valorFormatado}</b>
                    <span>{b.rotuloCompleto}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
