import '@/features/visao-geral/components/visao-geral.css'
import { useState } from 'react'
import type { StatusAgendamento } from '@/shared/api/database.types'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { Segmentado } from '@/shared/ui/Segmentado'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { Esqueleto } from '@/shared/ui/Carregando'
import { Botao } from '@/shared/ui/Botao'
import { formatarCentavos } from '@/shared/utils/moeda'
import { formatarDuracao } from '@/shared/utils/datas'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  COMPARACAO,
  OPCOES_DE_PERIODO,
  variacao,
  type Periodo,
} from '@/features/visao-geral/domain/indicadores'
import { useIndicadoresDoPeriodo, usePatioAgora } from '@/features/visao-geral/hooks/useVisaoGeral'
import { CartaoIndicador, Variacao } from '@/features/visao-geral/components/CartaoIndicador'
import { GraficoDeBarras } from '@/features/visao-geral/components/GraficoDeBarras'
import { ListaDeBarras } from '@/features/visao-geral/components/ListaDeBarras'

const PORCENTAGEM = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })
const REAIS_CURTO = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
})
const ORDEM_DOS_STATUS: StatusAgendamento[] = [
  'aguardando',
  'em_lavagem',
  'finalizacao',
  'pronto',
  'cancelado',
]
const COR_DO_STATUS: Record<StatusAgendamento, string> = {
  aguardando: 'var(--status-waiting-ink)',
  em_lavagem: 'var(--status-washing-ink)',
  finalizacao: 'var(--status-finishing-ink)',
  pronto: 'var(--status-ready-ink)',
  cancelado: 'var(--status-canceled-ink)',
}

function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`
}

function GradeCarregando({ quantos }: { quantos: number }) {
  return (
    <div className="app-kpis" aria-busy="true">
      {Array.from({ length: quantos }, (_, i) => (
        <div key={i} className="ws-card ws-kpi">
          <Esqueleto largura="50%" />
          <Esqueleto largura="40%" altura={28} />
          <Esqueleto largura="60%" />
        </div>
      ))}
    </div>
  )
}

function PatioAgora() {
  const { patio, isPending, isError, error } = usePatioAgora()
  return (
    <section className="app-secao" aria-labelledby="titulo-patio">
      <div className="app-secao__cabecalho">
        <h2 id="titulo-patio" className="t-subtitle app-sem-margem">
          Agora no pátio
        </h2>
        <span className="t-caption ws-muted">Atualiza a cada minuto</span>
      </div>
      {isPending ? (
        <GradeCarregando quantos={4} />
      ) : isError || !patio ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar o pátio"
          texto={mensagemDeErro(error)}
        />
      ) : (
        <div className="app-kpis">
          <CartaoIndicador
            destaque
            icone="ondas"
            rotulo="Em lavagem agora"
            valor={patio.emLavagem + patio.finalizacao}
            rodape={plural(patio.finalizacao, 'em finalização', 'em finalização')}
            para="/agenda"
          />
          <CartaoIndicador
            destaque
            icone="relogio"
            rotulo="Aguardando"
            valor={patio.aguardando}
            rodape={`de ${plural(patio.agendadosHoje, 'agendamento', 'agendamentos')} hoje`}
            para="/agenda"
          />
          <CartaoIndicador
            destaque
            icone="check"
            rotulo="Prontos para retirar"
            valor={patio.prontos}
            rodape="hoje"
            para="/agenda"
          />
          <CartaoIndicador
            destaque
            icone="calendario"
            rotulo="Agendamentos ativos"
            valor={patio.ativos}
            rodape="de hoje em diante, não concluídos"
            para="/agenda"
          />
        </div>
      )}
    </section>
  )
}

function Desempenho() {
  const [periodo, setPeriodo] = useState<Periodo>('7d')
  const [medida, setMedida] = useState<'faturamento' | 'lavagens'>('faturamento')
  const { dados, clientes, carregando, atualizando, erro, tentarDeNovo } =
    useIndicadoresDoPeriodo(periodo)
  const comparacao = COMPARACAO[periodo]

  return (
    <section className="app-secao" aria-labelledby="titulo-desempenho" aria-busy={atualizando}>
      <div className="app-secao__cabecalho">
        <h2 id="titulo-desempenho" className="t-subtitle app-sem-margem">
          Desempenho
        </h2>
        <Segmentado
          rotulo="Período"
          opcoes={OPCOES_DE_PERIODO}
          valor={periodo}
          aoMudar={setPeriodo}
          pequeno
        />
      </div>

      {carregando ? (
        <GradeCarregando quantos={6} />
      ) : erro || !dados ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar os números"
          texto={mensagemDeErro(erro)}
          acao={<Botao onClick={() => void tentarDeNovo()}>Tentar de novo</Botao>}
        />
      ) : (
        <>
          <div className="app-kpis app-kpis--6">
            <CartaoIndicador
              icone="dinheiro"
              rotulo="Faturamento"
              valor={formatarCentavos(dados.resumo.faturamentoCentavos)}
              rodape={
                <>
                  <Variacao
                    valor={variacao(
                      dados.resumo.faturamentoCentavos,
                      dados.resumoAnterior.faturamentoCentavos,
                    )}
                  />
                  {comparacao}
                </>
              }
            />
            <CartaoIndicador
              icone="carro"
              rotulo="Lavagens concluídas"
              valor={dados.resumo.concluidas}
              rodape={
                <>
                  <Variacao
                    valor={variacao(dados.resumo.concluidas, dados.resumoAnterior.concluidas)}
                  />
                  {comparacao}
                </>
              }
            />
            <CartaoIndicador
              icone="tendencia"
              rotulo="Ticket médio"
              valor={
                dados.resumo.ticketMedioCentavos === null
                  ? '—'
                  : formatarCentavos(dados.resumo.ticketMedioCentavos)
              }
              rodape={
                <>
                  <Variacao
                    valor={variacao(
                      dados.resumo.ticketMedioCentavos,
                      dados.resumoAnterior.ticketMedioCentavos,
                    )}
                  />
                  {comparacao}
                </>
              }
            />
            <CartaoIndicador
              icone="relogio"
              rotulo="Tempo médio de lavagem"
              valor={
                dados.resumo.tempoMedioMinutos === null
                  ? '—'
                  : formatarDuracao(dados.resumo.tempoMedioMinutos)
              }
              rodape={
                <>
                  <Variacao
                    menorEMelhor
                    valor={variacao(
                      dados.resumo.tempoMedioMinutos,
                      dados.resumoAnterior.tempoMedioMinutos,
                    )}
                  />
                  do início ao pronto
                </>
              }
            />
            <CartaoIndicador
              icone="alerta"
              rotulo="Cancelamentos"
              valor={
                dados.resumo.taxaDeCancelamento === null
                  ? '—'
                  : PORCENTAGEM.format(dados.resumo.taxaDeCancelamento)
              }
              rodape={
                <>
                  <Variacao
                    menorEMelhor
                    valor={variacao(
                      dados.resumo.taxaDeCancelamento,
                      dados.resumoAnterior.taxaDeCancelamento,
                    )}
                  />
                  {plural(dados.resumo.cancelados, 'de', 'de')} {dados.resumo.total}
                </>
              }
            />
            <CartaoIndicador
              icone="pessoas"
              rotulo="Clientes"
              valor={clientes?.total ?? '—'}
              rodape={
                clientes ? `+${plural(clientes.novos, 'novo', 'novos')} no período` : undefined
              }
              para="/clientes"
            />
          </div>

          <div className="app-paineis">
            <div className="app-paineis__largo">
              <GraficoDeBarras
                titulo={
                  medida === 'faturamento'
                    ? periodo === 'hoje'
                      ? 'Faturamento por hora'
                      : 'Faturamento por dia'
                    : periodo === 'hoje'
                      ? 'Lavagens por hora'
                      : 'Lavagens por dia'
                }
                medida={medida === 'faturamento' ? 'Faturamento' : 'Lavagens'}
                vazio="Nenhuma lavagem concluída no período."
                formatarEixo={(v) =>
                  medida === 'faturamento'
                    ? REAIS_CURTO.format(v / 100)
                    : String(Math.round(v * 10) / 10)
                }
                barras={dados.serie.map((p) => ({
                  chave: p.chave,
                  rotulo: p.rotulo,
                  rotuloCompleto: p.rotuloCompleto,
                  valor: medida === 'faturamento' ? p.faturamentoCentavos : p.concluidas,
                  valorFormatado:
                    medida === 'faturamento'
                      ? formatarCentavos(p.faturamentoCentavos)
                      : plural(p.concluidas, 'lavagem', 'lavagens'),
                }))}
                acoes={
                  <Segmentado
                    rotulo="Medida do gráfico"
                    pequeno
                    opcoes={[
                      { valor: 'faturamento', rotulo: 'Faturamento' },
                      { valor: 'lavagens', rotulo: 'Lavagens' },
                    ]}
                    valor={medida}
                    aoMudar={setMedida}
                  />
                }
              />
            </div>

            <section className="ws-card app-painel" aria-labelledby="titulo-status">
              <header className="app-painel__cabecalho">
                <h2 id="titulo-status" className="t-subtitle app-sem-margem">
                  Agendamentos por status
                </h2>
                <span className="t-caption ws-muted">{dados.resumo.total} no período</span>
              </header>
              <ListaDeBarras
                rotulo="Agendamentos por status"
                linhas={ORDEM_DOS_STATUS.map((s) => ({
                  chave: s,
                  nome: <StatusBadge status={s} />,
                  valor: dados.status[s],
                  detalhe: String(dados.status[s]),
                  cor: COR_DO_STATUS[s],
                }))}
              />
            </section>

            <section className="ws-card app-painel" aria-labelledby="titulo-servicos">
              <header className="app-painel__cabecalho">
                <h2 id="titulo-servicos" className="t-subtitle app-sem-margem">
                  Serviços mais feitos
                </h2>
              </header>
              {dados.servicos.length ? (
                <ListaDeBarras
                  rotulo="Serviços mais feitos"
                  linhas={dados.servicos.map((s) => ({
                    chave: s.id,
                    nome: s.nome,
                    valor: s.quantidade,
                    detalhe: `${s.quantidade} · ${formatarCentavos(s.faturamentoCentavos)}`,
                  }))}
                />
              ) : (
                <p className="ws-muted app-painel__vazio">Nenhum serviço concluído no período.</p>
              )}
            </section>

            <section className="ws-card app-painel" aria-labelledby="titulo-equipe">
              <header className="app-painel__cabecalho">
                <h2 id="titulo-equipe" className="t-subtitle app-sem-margem">
                  Equipe
                </h2>
                <span className="t-caption ws-muted">lavagens concluídas</span>
              </header>
              {dados.equipe.length ? (
                <div className="app-painel__rolagem">
                  <table className="ws-table">
                    <caption className="ws-sr">Lavagens concluídas por funcionário</caption>
                    <thead>
                      <tr>
                        <th scope="col">Funcionário</th>
                        <th scope="col" className="num">
                          Lavagens
                        </th>
                        <th scope="col" className="num">
                          Faturamento
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {dados.equipe.map((f) => (
                        <tr key={f.id}>
                          <td>{f.nome}</td>
                          <td className="num">{f.quantidade}</td>
                          <td className="num">{formatarCentavos(f.faturamentoCentavos)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="ws-muted app-painel__vazio">Nenhuma lavagem concluída no período.</p>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  )
}

export default function PaginaVisaoGeral() {
  return (
    <>
      <CabecalhoPagina
        titulo="Visão geral"
        descricao="Como está o lava-jato agora e no período escolhido."
      />
      <PatioAgora />
      <Desempenho />
    </>
  )
}
