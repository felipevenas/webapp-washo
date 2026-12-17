import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { inicioDoDia } from '@/shared/utils/datas'
import {
  dentroDa,
  desempenhoDaEquipe,
  distribuicaoPorStatus,
  janelasDoPeriodo,
  patioAgora,
  rankingDeServicos,
  resumoDoPeriodo,
  serieDoPeriodo,
  type Periodo,
} from '@/features/visao-geral/domain/indicadores'
import { visaoGeralSupabase } from '@/features/visao-geral/services/visaoGeralRepositorio'

const repositorio = visaoGeralSupabase
const UM_MINUTO = 60_000

// Debaixo de ['agendamentos']: qualquer mudança na agenda invalida a visão geral.
const chave = (lavaJatoId: string, ...resto: string[]) => [
  'agendamentos',
  lavaJatoId,
  'visao-geral',
  ...resto,
]

/** Pátio de hoje e agendamentos ativos daqui para frente; atualiza a cada minuto. */
export function usePatioAgora() {
  const lavaJatoId = useLavaJatoId()
  const consulta = useQuery({
    queryKey: chave(lavaJatoId, 'patio'),
    queryFn: () => repositorio.listarAgendamentos(lavaJatoId, inicioDoDia(new Date()), null),
    refetchInterval: UM_MINUTO,
  })
  const patio = useMemo(
    () => (consulta.data ? patioAgora(consulta.data, new Date()) : null),
    [consulta.data],
  )
  return { ...consulta, patio }
}

/** Indicadores do período escolhido, comparados com o período anterior. */
export function useIndicadoresDoPeriodo(periodo: Periodo) {
  const lavaJatoId = useLavaJatoId()
  const janelas = useMemo(() => janelasDoPeriodo(periodo, new Date()), [periodo])

  const agendamentos = useQuery({
    queryKey: chave(lavaJatoId, 'periodo', periodo, janelas.atual.de.toISOString()),
    queryFn: () =>
      repositorio.listarAgendamentos(lavaJatoId, janelas.anterior.de, janelas.atual.ate),
    placeholderData: keepPreviousData,
    refetchInterval: UM_MINUTO,
  })
  const clientes = useQuery({
    queryKey: ['clientes', lavaJatoId, 'contagem', janelas.atual.de.toISOString()],
    queryFn: () => repositorio.contarClientes(lavaJatoId, janelas.atual.de),
    placeholderData: keepPreviousData,
  })

  const dados = useMemo(() => {
    if (!agendamentos.data) return null
    const atual = agendamentos.data.filter(dentroDa(janelas.atual))
    const anterior = agendamentos.data.filter(dentroDa(janelas.anterior))
    return {
      resumo: resumoDoPeriodo(atual),
      resumoAnterior: resumoDoPeriodo(anterior),
      serie: serieDoPeriodo(atual, janelas.atual, periodo),
      servicos: rankingDeServicos(atual),
      equipe: desempenhoDaEquipe(atual),
      status: distribuicaoPorStatus(atual),
    }
  }, [agendamentos.data, janelas, periodo])

  return {
    dados,
    clientes: clientes.data ?? null,
    carregando: agendamentos.isPending,
    atualizando: agendamentos.isFetching && !agendamentos.isPending,
    erro: agendamentos.error,
    tentarDeNovo: agendamentos.refetch,
  }
}
