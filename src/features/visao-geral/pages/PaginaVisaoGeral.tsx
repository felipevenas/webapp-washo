import '@/features/visao-geral/components/visao-geral.css'
import { useState } from 'react'
import type { StatusAgendamento } from '@/shared/api/database.types'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { Segmentado } from '@/shared/ui/Segmentado'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { Esqueleto, EsqueletoDeLista } from '@/shared/ui/Carregando'
import { Botao } from '@/shared/ui/Botao'
import { PlacaTexto } from '@/shared/ui/Placa'
import { Tabela, type Coluna } from '@/shared/ui/Tabela'
import { useAgora } from '@/shared/hooks/useAgora'
import { formatarCentavos } from '@/shared/utils/moeda'
import { formatarDiaMes, formatarDuracao, formatarHora } from '@/shared/utils/datas'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  COMPARACAO,
  OPCOES_DE_PERIODO,
  resumoDoDia,
  variacao,
  type Periodo,
  type UltimoAtendimento,
} from '@/features/visao-geral/domain/indicadores'
import {
  useAgendamentosDeHoje,
  useBoxesDaVisaoGeral,
  useIndicadoresDoPeriodo,
  useUltimosAtendimentos,
} from '@/features/visao-geral/hooks/useVisaoGeral'
import { CartaoIndicador, Variacao } from '@/features/visao-geral/components/CartaoIndicador'
import { GraficoDeLinha } from '@/features/visao-geral/components/GraficoDeLinha'
import { ListaDeBarras } from '@/features/visao-geral/components/ListaDeBarras'
import { TanquesDosBoxes } from '@/features/visao-geral/components/TanquesDosBoxes'
import { GavetaAgendamentoRapido } from '@/features/visao-geral/components/GavetaAgendamentoRapido'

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

function PainelDoDia() {
  const agora = useAgora(30_000)
  const {
    data: agendamentos = [],
    isPending: carregandoAgendamentos,
    isError: erroAgendamentos,
    error: erroAg,
    refetch: recarregarAg,
  } = useAgendamentosDeHoje()
  const {
    data: boxes = [],
    isPending: carregandoBoxes,
    isError: erroBoxes,
    error: erroBx,
    refetch: recarregarBoxes,
  } = useBoxesDaVisaoGeral()
  const {
    data: ultimos = [],
    isPending: carregandoUltimos,
    isError: erroUltimos,
    error: erroUlt,
    refetch: recarregarUltimos,
  } = useUltimosAtendimentos()

  const resumo = resumoDoDia(agendamentos, boxes, agora)
  const carregando = carregandoAgendamentos || carregandoBoxes
  const erro = erroAgendamentos || erroBoxes ? (erroAg ?? erroBx) : null

  const colunasUltimos: Coluna<UltimoAtendimento>[] = [
    {
      titulo: 'Início',
      largura: '120px',
      celula: (u) => {
        const d = new Date(u.inicio)
        return (
          <span className="t-num">
            {formatarDiaMes(d)} · {formatarHora(d)}
          </span>
        )
      },
    },
    {
      titulo: 'Cliente',
      celula: (u) => <span className="t-body-strong">{u.cliente_nome ?? '—'}</span>,
    },
    {
      titulo: 'Veículo',
      celula: (u) =>
        u.veiculo_placa ? (
          <span>
            <PlacaTexto valor={u.veiculo_placa} />
            <span className="ws-muted"> · {u.veiculo_modelo ?? '—'}</span>
          </span>
        ) : (
          '—'
        ),
    },
    { titulo: 'Serviço', celula: (u) => u.servico_nome ?? '—' },
    { titulo: 'Status', celula: (u) => <StatusBadge status={u.status} /> },
    {
      titulo: 'Valor',
      numerica: true,
      largura: '112px',
      celula: (u) => formatarCentavos(u.preco_centavos),
    },
  ]

  return (
    <>
      <section className="app-secao" aria-labelledby="titulo-resumo-dia">
        <div className="app-secao__cabecalho">
          <h2 id="titulo-resumo-dia" className="t-subtitle app-sem-margem">
            Resumo do dia
          </h2>
          <span className="t-caption ws-muted">Atualiza a cada minuto</span>
        </div>
        {carregando ? (
          <GradeCarregando quantos={4} />
        ) : erro ? (
          <EstadoVazio
            erro
            titulo="Não foi possível carregar o resumo"
            texto={mensagemDeErro(erro)}
            acao={
              <Botao
                onClick={() => {
                  void recarregarAg()
                  void recarregarBoxes()
                }}
              >
                Tentar de novo
              </Botao>
            }
          />
        ) : (
          <div className="app-kpis">
            <CartaoIndicador
              destaque
              icone="dinheiro"
              rotulo="Faturamento do dia"
              valor={formatarCentavos(resumo.faturamentoCentavos)}
              rodape={`${resumo.veiculosAtendidos} concluídos hoje`}
            />
            <CartaoIndicador
              destaque
              icone="carro"
              rotulo="Veículos atendidos"
              valor={resumo.veiculosAtendidos}
              rodape="lavagens prontas hoje"
            />
            <CartaoIndicador
              destaque
              icone="tendencia"
              rotulo="Ticket médio"
              valor={
                resumo.ticketMedioCentavos === null
                  ? '—'
                  : formatarCentavos(resumo.ticketMedioCentavos)
              }
              rodape="por lavagem concluída"
            />
            <CartaoIndicador
              destaque
              icone="painel"
              rotulo="Boxes ocupados"
              valor={
                resumo.boxesAtivos ? `${resumo.boxesOcupados} de ${resumo.boxesAtivos}` : '—'
              }
              rodape={
                resumo.boxesAtivos
                  ? `${resumo.boxesLivres} livres agora`
                  : 'Nenhum box ativo'
              }
              para="/operacao"
            />
          </div>
        )}
      </section>

      <section className="app-secao" aria-labelledby="titulo-boxes-agora">
        <div className="app-secao__cabecalho">
          <h2 id="titulo-boxes-agora" className="t-subtitle app-sem-margem">
            Boxes agora
          </h2>
          <span className="t-caption ws-muted">Nível de cada box em tempo real</span>
        </div>
        {carregandoBoxes ? (
          <GradeCarregando quantos={4} />
        ) : erroBoxes ? (
          <EstadoVazio
            erro
            titulo="Não foi possível carregar os boxes"
            texto={mensagemDeErro(erroBx)}
            acao={<Botao onClick={() => void recarregarBoxes()}>Tentar de novo</Botao>}
          />
        ) : boxes.length === 0 ? (
          <EstadoVazio
            titulo="Nenhum box ativo"
            texto="Ative os boxes em Configurações para ver a ocupação do pátio."
          />
        ) : (
          <TanquesDosBoxes boxes={boxes} agendamentos={agendamentos} agora={agora} />
        )}
      </section>

      <section className="app-secao" aria-labelledby="titulo-ultimos">
        <div className="app-secao__cabecalho">
          <h2 id="titulo-ultimos" className="t-subtitle app-sem-margem">
            Últimos atendimentos
          </h2>
        </div>
        {carregandoUltimos ? (
          <EsqueletoDeLista rotulo="Carregando últimos atendimentos" linhas={4} />
        ) : erroUltimos ? (
          <EstadoVazio
            erro
            titulo="Não foi possível carregar os atendimentos"
            texto={mensagemDeErro(erroUlt)}
            acao={<Botao onClick={() => void recarregarUltimos()}>Tentar de novo</Botao>}
          />
        ) : ultimos.length === 0 ? (
          <div className="ws-card">
            <EstadoVazio
              titulo="Nenhum atendimento ainda"
              texto="Os últimos agendamentos do lava-jato aparecem aqui."
            />
          </div>
        ) : (
          <Tabela
            legenda="Últimos atendimentos"
            colunas={colunasUltimos}
            itens={ultimos}
            chave={(u) => u.id}
          />
        )}
      </section>
    </>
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
              <GraficoDeLinha
                titulo={
                  medida === 'faturamento'
                    ? periodo === 'hoje'
                      ? 'Faturamento por hora'
                      : 'Faturamento por dia'
                    : periodo === 'hoje'
                      ? 'Lavagens por hora'
                      : 'Lavagens por dia'
                }
                vazio="Nenhuma lavagem concluída no período."
                formatarEixo={(v) =>
                  medida === 'faturamento'
                    ? REAIS_CURTO.format(v / 100)
                    : String(Math.round(v * 10) / 10)
                }
                pontos={dados.serie.map((p) => ({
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
  const [rapidoAberto, setRapidoAberto] = useState(false)
  return (
    <>
      <CabecalhoPagina
        titulo="Visão geral"
        descricao="Como está o lava-jato agora e no período escolhido."
        acoes={
          <Botao variante="primario" icone="mais" onClick={() => setRapidoAberto(true)}>
            Agendamento rápido
          </Botao>
        }
      />
      <PainelDoDia />
      <Desempenho />
      {rapidoAberto && <GavetaAgendamentoRapido aoFechar={() => setRapidoAberto(false)} />}
    </>
  )
}
