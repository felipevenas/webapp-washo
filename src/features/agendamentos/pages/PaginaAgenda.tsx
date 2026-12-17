import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { Botao } from '@/shared/ui/Botao'
import { Segmentado } from '@/shared/ui/Segmentado'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { inicioDaSemana, mesmoDia, somarDias } from '@/shared/utils/datas'
import type { Agendamento } from '@/features/agendamentos/domain/agendamento'
import { agruparPorDia, diasDaSemana, rotuloDaSemana } from '@/features/agendamentos/domain/grade'
import { useAgendamentosDaSemana } from '@/features/agendamentos/hooks/useAgendamentos'
import { useAgora } from '@/features/agendamentos/hooks/useAgora'
import { useTelaEstreita } from '@/features/agendamentos/hooks/useTelaEstreita'
import { GradeSemanal } from '@/features/agendamentos/components/GradeSemanal'
import { AgendaDoDia } from '@/features/agendamentos/components/AgendaDoDia'
import { GavetaAgendamento } from '@/features/agendamentos/components/GavetaAgendamento'
import { GavetaFormularioAgendamento } from '@/features/agendamentos/components/GavetaFormularioAgendamento'
import '@/features/agendamentos/components/agenda.css'

type Visao = 'dia' | 'semana'
const VISOES = [
  { valor: 'dia', rotulo: 'Dia' },
  { valor: 'semana', rotulo: 'Semana' },
] as const

/** Uma gaveta por vez: detalhes de um agendamento ou o formulário (novo/edição). */
type Painel =
  | { tipo: 'detalhes'; id: string }
  | { tipo: 'formulario'; id: string | null; inicio?: string | null }
  | null

export default function PaginaAgenda() {
  const agora = useAgora()
  const telaEstreita = useTelaEstreita()
  const [semana, setSemana] = useState(() => inicioDaSemana(new Date()))
  const [visao, setVisao] = useState<Visao>('semana')
  const [painel, setPainel] = useState<Painel>(null)
  const { data: agendamentos, isPending, isError, refetch } = useAgendamentosDaSemana(semana)

  // `?abrir=<id>` vem do sino da navbar (agendamentos de hoje): volta para esta semana e abre.
  const [params, setParams] = useSearchParams()
  const idParaAbrir = params.get('abrir')
  useEffect(() => {
    if (!idParaAbrir) return
    setSemana(inicioDaSemana(new Date()))
    setPainel({ tipo: 'detalhes', id: idParaAbrir })
    setParams({}, { replace: true })
  }, [idParaAbrir, setParams])

  const dias = diasDaSemana(semana)
  const rotulo = rotuloDaSemana(semana)
  const ehEstaSemana = mesmoDia(semana, inicioDaSemana(agora))
  const lista = agendamentos ?? []
  const ativos = lista.filter((a) => a.status !== 'cancelado')
  const cancelados = lista.length - ativos.length

  // Fonte única: a gaveta lê o agendamento do cache da semana, sempre atualizado.
  const idAberto = painel?.id ?? null
  const aberto = idAberto ? (lista.find((a) => a.id === idAberto) ?? null) : null

  const abrir = (id: string) => setPainel({ tipo: 'detalhes', id })
  const novo = (inicio?: Date) =>
    setPainel({ tipo: 'formulario', id: null, inicio: inicio?.toISOString() ?? null })

  function aoSalvar(salvo: Agendamento) {
    // Leva a agenda até a semana do agendamento salvo e abre os detalhes (com o link do cliente).
    setSemana(inicioDaSemana(new Date(salvo.inicio)))
    setPainel({ tipo: 'detalhes', id: salvo.id })
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Agenda"
        descricao="Os atendimentos da semana, por horário."
        acoes={
          <Botao variante="primario" icone="mais" onClick={() => novo()}>
            Novo agendamento
          </Botao>
        }
      />

      <div className="app-barra">
        <div className="agenda-navegacao">
          <Botao
            apenasIcone
            variante="fantasma"
            icone="setaEsquerda"
            aria-label="Semana anterior"
            onClick={() => setSemana((s) => somarDias(s, -7))}
          />
          <span className="t-body-strong agenda-navegacao__rotulo" aria-live="polite">
            {rotulo}
          </span>
          <Botao
            apenasIcone
            variante="fantasma"
            icone="setaDireita"
            aria-label="Próxima semana"
            onClick={() => setSemana((s) => somarDias(s, 7))}
          />
          <Botao
            pequeno
            disabled={ehEstaSemana}
            onClick={() => setSemana(inicioDaSemana(new Date()))}
          >
            Hoje
          </Botao>
        </div>
        <Segmentado rotulo="Visão da agenda" opcoes={VISOES} valor={visao} aoMudar={setVisao} />
      </div>

      {isPending ? (
        <EsqueletoDeLista rotulo="Carregando agenda" />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar a agenda"
          texto="Verifique a conexão e tente de novo."
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : lista.length === 0 ? (
        <EstadoVazio
          titulo="Semana livre"
          texto="Nenhum agendamento nesta semana. Agende uma lavagem para ela aparecer aqui."
          acao={
            <Botao variante="primario" icone="mais" onClick={() => novo()}>
              Novo agendamento
            </Botao>
          }
        />
      ) : visao === 'dia' ? (
        <AgendaDoDia
          key={semana.toISOString()}
          dias={dias}
          grupos={agruparPorDia(lista, semana)}
          agora={agora}
          selecionadoId={idAberto}
          aoAbrir={abrir}
        />
      ) : telaEstreita ? (
        <AgendaDoDia
          key={semana.toISOString()}
          dias={dias}
          grupos={agruparPorDia(lista, semana)}
          agora={agora}
          selecionadoId={idAberto}
          aoAbrir={abrir}
        />
      ) : (
        <>
          <GradeSemanal
            dias={dias}
            grupos={agruparPorDia(ativos, semana)}
            agora={agora}
            rotulo={rotulo}
            aoAbrir={abrir}
            aoAgendarLivre={(inicio) => novo(inicio)}
          />
          {cancelados > 0 && (
            <p className="t-caption ws-muted app-sem-margem">
              {cancelados === 1
                ? '1 agendamento cancelado'
                : `${cancelados} agendamentos cancelados`}{' '}
              nesta semana: veja na visão Dia.
            </p>
          )}
        </>
      )}

      {painel?.tipo === 'detalhes' && aberto && (
        <GavetaAgendamento
          key={aberto.id}
          agendamento={aberto}
          agora={agora}
          aoFechar={() => setPainel(null)}
          aoEditar={() => setPainel({ tipo: 'formulario', id: aberto.id })}
        />
      )}

      {painel?.tipo === 'formulario' && (painel.id === null || aberto) && (
        <GavetaFormularioAgendamento
          key={`${painel.id ?? 'novo'}-${painel.inicio ?? ''}`}
          agendamento={aberto}
          inicioSugerido={painel.inicio ? new Date(painel.inicio) : null}
          aoFechar={() => setPainel(painel.id ? { tipo: 'detalhes', id: painel.id } : null)}
          aoSalvar={aoSalvar}
        />
      )}
    </>
  )
}
