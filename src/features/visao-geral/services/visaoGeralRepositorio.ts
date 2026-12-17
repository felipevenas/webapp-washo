import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type {
  AgendamentoResumo,
  BoxResumo,
  UltimoAtendimento,
} from '@/features/visao-geral/domain/indicadores'

export interface ContagemDeClientes {
  total: number
  novos: number
}

export interface VisaoGeralRepositorio {
  /** Agendamentos com `inicio` em [de, ate); `ate` nulo = sem limite. */
  listarAgendamentos(lavaJatoId: string, de: Date, ate: Date | null): Promise<AgendamentoResumo[]>
  contarClientes(lavaJatoId: string, novosDesde: Date): Promise<ContagemDeClientes>
  listarBoxesAtivos(lavaJatoId: string): Promise<BoxResumo[]>
  listarUltimosAtendimentos(lavaJatoId: string): Promise<UltimoAtendimento[]>
}

// Só o necessário para os números (sem cliente, placa ou observações).
const COLUNAS =
  'id, inicio, status, preco_centavos, duracao_minutos, box_id, em_lavagem_em, pronto_em, servico:servicos(id, nome), funcionario:funcionarios(id, nome), veiculo:veiculos(placa, modelo, cor)'
// Limite padrão de linhas por resposta do PostgREST.
const PAGINA = 1000

export const visaoGeralSupabase: VisaoGeralRepositorio = {
  async listarAgendamentos(lavaJatoId, de, ate) {
    const todos: AgendamentoResumo[] = []
    for (let desde = 0; ; desde += PAGINA) {
      let consulta = supabase
        .from('agendamentos')
        .select(COLUNAS)
        .eq('lava_jato_id', lavaJatoId)
        .gte('inicio', de.toISOString())
      if (ate) consulta = consulta.lt('inicio', ate.toISOString())
      const { data, error } = await consulta
        .order('inicio')
        .order('id')
        .range(desde, desde + PAGINA - 1)
      if (error) throw traduzirErroSupabase(error)
      todos.push(...((data ?? []) as AgendamentoResumo[]))
      if (!data || data.length < PAGINA) return todos
    }
  },

  async contarClientes(lavaJatoId, novosDesde) {
    const base = () =>
      supabase
        .from('clientes')
        .select('id', { count: 'exact', head: true })
        .eq('lava_jato_id', lavaJatoId)
    const [total, novos] = await Promise.all([
      base(),
      base().gte('criado_em', novosDesde.toISOString()),
    ])
    if (total.error) throw traduzirErroSupabase(total.error)
    if (novos.error) throw traduzirErroSupabase(novos.error)
    return { total: total.count ?? 0, novos: novos.count ?? 0 }
  },

  async listarBoxesAtivos(lavaJatoId) {
    const { data, error } = await supabase
      .from('boxes')
      .select('id, nome, ordem')
      .eq('lava_jato_id', lavaJatoId)
      .eq('ativo', true)
      .order('ordem')
      .order('nome')
    if (error) throw traduzirErroSupabase(error)
    return data ?? []
  },

  async listarUltimosAtendimentos(lavaJatoId) {
    const { data, error } = await supabase
      .from('agendamentos')
      .select(
        'id, inicio, status, preco_centavos, cliente:clientes(nome), veiculo:veiculos(placa, modelo), servico:servicos(nome)',
      )
      .eq('lava_jato_id', lavaJatoId)
      .neq('status', 'cancelado')
      .lte('inicio', new Date().toISOString())
      .order('inicio', { ascending: false })
      .limit(6)
    if (error) throw traduzirErroSupabase(error)
    type Linha = {
      id: string
      inicio: string
      status: UltimoAtendimento['status']
      preco_centavos: number
      cliente: { nome: string } | null
      veiculo: { placa: string; modelo: string } | null
      servico: { nome: string } | null
    }
    return ((data ?? []) as unknown as Linha[]).map((l) => ({
      id: l.id,
      inicio: l.inicio,
      status: l.status,
      preco_centavos: l.preco_centavos,
      cliente_nome: l.cliente?.nome ?? null,
      veiculo_placa: l.veiculo?.placa ?? null,
      veiculo_modelo: l.veiculo?.modelo ?? null,
      servico_nome: l.servico?.nome ?? null,
    }))
  },
}
