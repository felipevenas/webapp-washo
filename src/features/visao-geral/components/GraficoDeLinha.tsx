import { useId, useState, type ReactNode } from 'react'
import { Botao } from '@/shared/ui/Botao'

export interface PontoLinha {
  chave: string
  rotulo: string
  rotuloCompleto: string
  valor: number
  valorFormatado: string
}

interface GraficoDeLinhaProps {
  titulo: string
  pontos: PontoLinha[]
  vazio: string
  formatarEixo: (valor: number) => string
  acoes?: ReactNode
}

function topoDoEixo(max: number): number {
  if (max <= 0) return 1
  const magnitude = 10 ** Math.floor(Math.log10(max))
  for (const passo of [1, 2, 2.5, 5, 10]) {
    const topo = passo * magnitude
    if (topo >= max) return topo
  }
  return 10 * magnitude
}

/** Gráfico de linha da marca: série em `aqua`, área em `foam`, eixo recessivo. */
export function GraficoDeLinha({
  titulo,
  pontos,
  vazio,
  formatarEixo,
  acoes,
}: GraficoDeLinhaProps) {
  const idTitulo = useId()
  const [emTabela, setEmTabela] = useState(false)
  const total = pontos.reduce((s, p) => s + p.valor, 0)
  const max = Math.max(0, ...pontos.map((p) => p.valor))
  const topo = topoDoEixo(max)

  const L = 56
  const R = 16
  const T = 16
  const B = 34
  const W = 640
  const H = 220
  const largura = W - L - R
  const altura = H - T - B
  const n = pontos.length
  const x = (i: number) => (n <= 1 ? L + largura / 2 : L + (i * largura) / (n - 1))
  const y = (v: number) => T + altura - (max > 0 ? (v / topo) * altura : 0)
  const linha = pontos.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(p.valor)}`).join(' ')
  const area =
    n > 0
      ? `${linha} L ${x(n - 1)} ${T + altura} L ${x(0)} ${T + altura} Z`
      : ''
  const puloRotulo = n > 10 ? Math.ceil(n / 8) : 1

  return (
    <section className="ws-card app-painel" aria-labelledby={idTitulo}>
      <header className="app-painel__cabecalho">
        <h2 id={idTitulo} className="t-subtitle app-sem-margem">
          {titulo}
        </h2>
        <div className="app-painel__acoes">
          {acoes}
          <Botao
            pequeno
            variante="fantasma"
            aria-pressed={emTabela}
            onClick={() => setEmTabela((v) => !v)}
          >
            {emTabela ? 'Ver gráfico' : 'Ver tabela'}
          </Botao>
        </div>
      </header>

      {total === 0 && max === 0 ? (
        <p className="ws-muted app-painel__vazio">{vazio}</p>
      ) : emTabela ? (
        <div className="app-painel__rolagem">
          <table className="ws-table">
            <caption className="ws-sr">{titulo}</caption>
            <thead>
              <tr>
                <th scope="col">Quando</th>
                <th scope="col" className="num">
                  Valor
                </th>
              </tr>
            </thead>
            <tbody>
              {pontos.map((p) => (
                <tr key={p.chave}>
                  <td>{p.rotuloCompleto}</td>
                  <td className="num">{p.valorFormatado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="app-linha">
          <svg
            className="app-linha__svg"
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`${titulo}. Use "Ver tabela" para todos os valores.`}
          >
            {[1, 0.5, 0].map((fracao) => {
              const valor = topo * fracao
              const yy = y(valor)
              return (
                <g key={fracao}>
                  <line
                    className="app-linha__grade"
                    x1={L}
                    x2={W - R}
                    y1={yy}
                    y2={yy}
                  />
                  <text className="app-linha__eixo" x={L - 8} y={yy + 4} textAnchor="end">
                    {formatarEixo(valor)}
                  </text>
                </g>
              )
            })}
            {n > 0 && (
              <>
                <path className="app-linha__area" d={area} />
                <path className="app-linha__traco" d={linha} />
                {pontos.map((p, i) => (
                  <g key={p.chave}>
                    <circle
                      className="app-linha__ponto"
                      cx={x(i)}
                      cy={y(p.valor)}
                      r={p.valor === max && max > 0 ? 5 : 3}
                    >
                      <title>{`${p.rotuloCompleto}: ${p.valorFormatado}`}</title>
                    </circle>
                    {i % puloRotulo === 0 && (
                      <text
                        className="app-linha__rotulo"
                        x={x(i)}
                        y={H - 10}
                        textAnchor="middle"
                      >
                        {p.rotulo}
                      </text>
                    )}
                  </g>
                ))}
              </>
            )}
          </svg>
        </div>
      )}
    </section>
  )
}
