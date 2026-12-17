import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Botao } from '@/shared/ui/Botao'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { Segmentado } from '@/shared/ui/Segmentado'
import { VeiculoCard } from '@/shared/ui/VeiculoCard'
import { useAgora } from '@/shared/hooks/useAgora'
import { useEhDono } from '@/shared/contexts/SessaoContext'
import { useToast } from '@/shared/contexts/ToastContext'
import { ErroApi, mensagemDeErro } from '@/shared/api/erros'
import { iniciais } from '@/shared/utils/texto'
import {
  agruparPorStatus,
  atrasoEmMinutos,
  formatarCronometro,
  tempoNoStatusMs,
  type StatusOperacao,
} from '@/features/operacao/domain/operacao'
import {
  useAtendimentosDaOperacao,
  useBoxesDaOperacao,
  useMudarStatusDaOperacao,
} from '@/features/operacao/hooks/useOperacao'
import { QuadroDeOperacao } from '@/features/operacao/components/QuadroDeOperacao'
import { GradeDeBoxes } from '@/features/operacao/components/GradeDeBoxes'
import { GavetaDeAtendimento } from '@/features/operacao/components/GavetaDeAtendimento'
import '@/features/operacao/components/operacao.css'

type Visao = 'kanban' | 'boxes'
type Filtro = 'ativos' | 'cancelados'

const VISOES = [
  { valor: 'kanban', rotulo: 'Kanban' },
  { valor: 'boxes', rotulo: 'Boxes' },
] as const
const FILTROS = [
  { valor: 'ativos', rotulo: 'Ativos' },
  { valor: 'cancelados', rotulo: 'Cancelados' },
] as const

export default function PaginaOperacao() {
  const agora = useAgora(1000)
  const navegar = useNavigate()
  const ehDono = useEhDono()
  const toast = useToast()
  const [visao, setVisao] = useState<Visao>('kanban')
  const [filtro, setFiltro] = useState<Filtro>('ativos')
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null)
  const {
    data: atendimentos = [],
    isPending,
    isError,
    error,
    refetch,
  } = useAtendimentosDaOperacao()
  const { data: boxes = [], isPending: carregandoBoxes } = useBoxesDaOperacao()
  const mudarStatus = useMudarStatusDaOperacao()

  const ativos = atendimentos.filter((a) => a.status !== 'cancelado')
  const cancelados = atendimentos.filter((a) => a.status === 'cancelado')
  const visiveis = filtro === 'cancelados' ? cancelados : ativos
  const grupos = agruparPorStatus(visiveis)
  const selecionado = selecionadoId
    ? (atendimentos.find((a) => a.id === selecionadoId) ?? null)
    : null

  function mover(id: string, destino: StatusOperacao) {
    mudarStatus.mutate(
      { id, status: destino },
      {
        onSuccess: () =>
          toast.sucesso('Etapa atualizada', 'O quadro já mostra o veículo na nova coluna.'),
        onError: (e) =>
          toast.erro(
            'Não foi possível mover',
            e instanceof ErroApi && e.codigo === '23505'
              ? 'Este box já está ocupado por outro atendimento ativo.'
              : mensagemDeErro(e),
          ),
      },
    )
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Operação"
        descricao="Os veículos no pátio, do check-in à retirada."
        acoes={
          <Botao onClick={() => navegar('/agenda')} icone="calendario">
            Abrir agenda
          </Botao>
        }
      />

      <div className="app-barra">
        <Segmentado
          rotulo="Visão da operação"
          opcoes={VISOES}
          valor={visao}
          aoMudar={setVisao}
        />
        {visao === 'kanban' && (
          <Segmentado
            rotulo="Filtro de atendimentos"
            pequeno
            opcoes={FILTROS}
            valor={filtro}
            aoMudar={setFiltro}
          />
        )}
      </div>

      {isPending || (visao === 'boxes' && carregandoBoxes) ? (
        <EsqueletoDeLista rotulo="Carregando operação" linhas={6} />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar a operação"
          texto={mensagemDeErro(error)}
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : visao === 'boxes' ? (
        boxes.length === 0 ? (
          <EstadoVazio
            titulo="Nenhum box ativo"
            texto={
              ehDono
                ? 'Ative ou cadastre boxes em Configurações para ver o mapa do pátio.'
                : 'Peça ao responsável para ativar os boxes do pátio.'
            }
            acao={
              ehDono ? (
                <Link to="/configuracoes" className="ws-btn ws-btn--primary">
                  Abrir configurações
                </Link>
              ) : undefined
            }
          />
        ) : (
          <GradeDeBoxes
            boxes={boxes}
            atendimentos={ativos}
            agora={agora}
            aoAbrir={setSelecionadoId}
          />
        )
      ) : visiveis.length === 0 ? (
        <EstadoVazio
          titulo={filtro === 'cancelados' ? 'Nenhum cancelado' : 'Pátio livre'}
          texto={
            filtro === 'cancelados'
              ? 'Nenhum atendimento cancelado hoje.'
              : 'Nenhum veículo na fila agora. Novos agendamentos de hoje aparecem aqui.'
          }
          acao={
            filtro === 'cancelados' ? (
              <Botao onClick={() => setFiltro('ativos')}>Ver ativos</Botao>
            ) : (
              <Botao onClick={() => navegar('/agenda')} icone="calendario">
                Abrir agenda
              </Botao>
            )
          }
        />
      ) : filtro === 'cancelados' ? (
        <div className="app-operacao__cancelados">
          {visiveis.map((item) => {
            const responsavel = item.funcionario_nome
            return (
              <VeiculoCard
                key={item.id}
                placa={item.veiculo_placa ?? '—'}
                modelo={item.veiculo_modelo ?? 'Veículo'}
                cor={item.veiculo_cor}
                status={item.status}
                servico={item.servico_nome ?? 'Serviço'}
                box={item.box_nome}
                progresso={0}
                tempo={formatarCronometro(tempoNoStatusMs(item, agora))}
                atrasoMinutos={atrasoEmMinutos(item, agora)}
                responsavelIniciais={responsavel ? iniciais(responsavel) : null}
                responsavelNome={responsavel}
                semBrilho
                selecionado={selecionadoId === item.id}
                aoAbrir={() => setSelecionadoId(item.id)}
              />
            )
          })}
        </div>
      ) : (
        <QuadroDeOperacao
          grupos={grupos}
          agora={agora}
          selecionadoId={selecionadoId}
          aoAbrir={setSelecionadoId}
          aoMover={mover}
        />
      )}

      {selecionado && (
        <GavetaDeAtendimento
          key={selecionado.id}
          atendimento={selecionado}
          aoFechar={() => setSelecionadoId(null)}
        />
      )}
    </>
  )
}
