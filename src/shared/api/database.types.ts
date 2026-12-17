/**
 * Tipos do banco no formato de `supabase gen types typescript`.
 * Escritos a partir de supabase/migrations; com o Supabase local rodando,
 * `npm run gen:types` regenera este arquivo.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type Relacao<Coluna extends string, Destino extends string> = {
  foreignKeyName: `${string}_${Coluna}_fkey`
  columns: [Coluna]
  isOneToOne: false
  referencedRelation: Destino
  referencedColumns: ['id']
}

type Tabela<Row, Obrigatorios extends keyof Row, Relacoes extends unknown[] = []> = {
  Row: Row
  Insert: Pick<Row, Obrigatorios> & Partial<Omit<Row, Obrigatorios>>
  Update: Partial<Row>
  Relationships: Relacoes
}

export type CheckinRow = {
  id: string
  lava_jato_id: string
  agendamento_id: string
  criado_por: string | null
  criado_em: string
}

export type CheckinItemRow = {
  id: string
  lava_jato_id: string
  checkin_id: string
  tipo: 'pintura' | 'vidros' | 'rodas' | 'objetos'
  estado: 'ok' | 'avaria' | 'na'
  observacao: string | null
  criado_em: string
}

export type CheckinFotoRow = {
  id: string
  lava_jato_id: string
  checkin_id: string
  item_tipo: 'pintura' | 'vidros' | 'rodas' | 'objetos' | null
  caminho: string
  criado_em: string
}

export type LancamentoFinanceiroRow = {
  id: string
  lava_jato_id: string
  tipo: 'receita' | 'despesa'
  descricao: string
  valor_centavos: number
  data: string
  status: 'pendente' | 'pago'
  categoria: string | null
  origem: 'manual' | 'agendamento'
  agendamento_id: string | null
  criado_em: string
  atualizado_em: string
}

export type MetaFinanceiraRow = {
  id: string
  lava_jato_id: string
  mes: string
  valor_centavos: number
  criado_em: string
  atualizado_em: string
}

export type StatusAgendamento = 'aguardando' | 'em_lavagem' | 'finalizacao' | 'pronto' | 'cancelado'
export type CategoriaServico = 'basico' | 'premium' | 'detalhamento'
export type UnidadeProduto = 'un' | 'ml' | 'l' | 'g' | 'kg'

export type SolicitacaoAgendamentoRow = {
  id: string
  lava_jato_id: string
  servico_id: string
  inicio: string
  nome: string
  telefone: string
  placa: string
  modelo: string
  preco_centavos: number
  duracao_minutos: number
  status: 'pendente' | 'aceita' | 'recusada'
  agendamento_id: string | null
  decidido_por: string | null
  decidido_em: string | null
  criado_em: string
  atualizado_em: string
}

export type LavaJatoRow = {
  id: string
  dono_id: string
  nome: string
  telefone: string | null
  cidade: string | null
  slug: string
  intervalo_agenda_minutos: number
  criado_em: string
  atualizado_em: string
}

export type ExpedienteRow = {
  id: string
  lava_jato_id: string
  dia_semana: number
  aberto: string
  fechado: string
  ativo: boolean
  criado_em: string
  atualizado_em: string
}

export type BoxRow = {
  id: string
  lava_jato_id: string
  nome: string
  ordem: number
  ativo: boolean
  criado_em: string
  atualizado_em: string
}

export type PerfilRow = {
  id: string
  nome: string
  criado_em: string
  atualizado_em: string
}

export type FuncionarioRow = {
  id: string
  lava_jato_id: string
  nome: string
  cargo: string | null
  telefone: string | null
  ativo: boolean
  /** Conta de login vinculada (null = funcionário sem acesso ao Washô). */
  usuario_id: string | null
  criado_em: string
  atualizado_em: string
}

export type ConviteFuncionarioRow = {
  id: string
  lava_jato_id: string
  funcionario_id: string
  token_hash: string
  expira_em: string
  usado_em: string | null
  criado_em: string
}

export type Papel = 'dono' | 'funcionario'

export type ClienteRow = {
  id: string
  lava_jato_id: string
  nome: string
  telefone: string | null
  email: string | null
  observacoes: string | null
  criado_em: string
  atualizado_em: string
}

export type VeiculoRow = {
  id: string
  lava_jato_id: string
  cliente_id: string
  placa: string
  modelo: string
  cor: string | null
  criado_em: string
  atualizado_em: string
}

export type ServicoRow = {
  id: string
  lava_jato_id: string
  nome: string
  descricao: string | null
  categoria: CategoriaServico
  preco_centavos: number
  duracao_minutos: number
  ativo: boolean
  criado_em: string
  atualizado_em: string
}

export type ProdutoRow = {
  id: string
  lava_jato_id: string
  nome: string
  unidade: UnidadeProduto
  custo_centavos: number | null
  estoque_atual: number
  estoque_minimo: number
  criado_em: string
  atualizado_em: string
}

export type MovimentoEstoqueRow = {
  id: string
  lava_jato_id: string
  produto_id: string
  tipo: 'entrada' | 'saida' | 'ajuste'
  quantidade: number
  motivo: string | null
  agendamento_id: string | null
  criado_por: string | null
  criado_em: string
}

export type ServicoProdutoRow = {
  lava_jato_id: string
  servico_id: string
  produto_id: string
  quantidade: number
}

export type AgendamentoRow = {
  id: string
  lava_jato_id: string
  cliente_id: string
  veiculo_id: string
  servico_id: string
  funcionario_id: string | null
  box_id: string | null
  inicio: string
  status: StatusAgendamento
  preco_centavos: number
  duracao_minutos: number
  observacoes: string | null
  token_acompanhamento: string
  em_lavagem_em: string | null
  finalizacao_em: string | null
  pronto_em: string | null
  cancelado_em: string | null
  link_expira_em: string | null
  criado_em: string
  atualizado_em: string
}

export type Database = {
  public: {
    Tables: {
      lava_jatos: Tabela<LavaJatoRow, 'dono_id' | 'nome' | 'slug'>
      expedientes: Tabela<ExpedienteRow, 'lava_jato_id' | 'dia_semana' | 'aberto' | 'fechado'>
      boxes: Tabela<BoxRow, 'lava_jato_id' | 'nome'>
      checkins: Tabela<CheckinRow, 'lava_jato_id' | 'agendamento_id'>
      checkin_itens: Tabela<CheckinItemRow, 'lava_jato_id' | 'checkin_id' | 'tipo' | 'estado'>
      checkin_fotos: Tabela<CheckinFotoRow, 'lava_jato_id' | 'checkin_id' | 'caminho'>
      lancamentos_financeiros: Tabela<
        LancamentoFinanceiroRow,
        'lava_jato_id' | 'tipo' | 'descricao' | 'valor_centavos'
      >
      metas_financeiras: Tabela<MetaFinanceiraRow, 'lava_jato_id' | 'mes' | 'valor_centavos'>
      perfis: Tabela<PerfilRow, 'id'>
      funcionarios: Tabela<FuncionarioRow, 'lava_jato_id' | 'nome'>
      convites_funcionario: Tabela<
        ConviteFuncionarioRow,
        'lava_jato_id' | 'funcionario_id' | 'token_hash' | 'expira_em'
      >
      clientes: Tabela<ClienteRow, 'lava_jato_id' | 'nome'>
      veiculos: Tabela<
        VeiculoRow,
        'lava_jato_id' | 'cliente_id' | 'placa' | 'modelo',
        [Relacao<'cliente_id', 'clientes'>]
      >
      servicos: Tabela<ServicoRow, 'lava_jato_id' | 'nome' | 'preco_centavos' | 'duracao_minutos'>
      solicitacoes_agendamento: Tabela<
        SolicitacaoAgendamentoRow,
        | 'lava_jato_id'
        | 'servico_id'
        | 'inicio'
        | 'nome'
        | 'telefone'
        | 'placa'
        | 'modelo'
        | 'preco_centavos'
        | 'duracao_minutos',
        [Relacao<'servico_id', 'servicos'>, Relacao<'agendamento_id', 'agendamentos'>]
      >
      produtos: Tabela<ProdutoRow, 'lava_jato_id' | 'nome'>
      movimentos_estoque: Tabela<
        MovimentoEstoqueRow,
        'lava_jato_id' | 'produto_id' | 'tipo' | 'quantidade'
      >
      servico_produtos: Tabela<
        ServicoProdutoRow,
        'lava_jato_id' | 'servico_id' | 'produto_id' | 'quantidade',
        [Relacao<'servico_id', 'servicos'>, Relacao<'produto_id', 'produtos'>]
      >
      agendamentos: Tabela<
        AgendamentoRow,
        | 'lava_jato_id'
        | 'cliente_id'
        | 'veiculo_id'
        | 'servico_id'
        | 'inicio'
        | 'preco_centavos'
        | 'duracao_minutos',
        [
          Relacao<'cliente_id', 'clientes'>,
          Relacao<'veiculo_id', 'veiculos'>,
          Relacao<'servico_id', 'servicos'>,
          Relacao<'funcionario_id', 'funcionarios'>,
          Relacao<'box_id', 'boxes'>,
        ]
      >
    }
    Views: { [_ in never]: never }
    Functions: {
      meu_lava_jato_id: { Args: Record<string, never>; Returns: string }
      criar_lava_jato: {
        Args: { p_nome: string; p_telefone?: string | null; p_cidade?: string | null }
        Returns: LavaJatoRow
      }
      acompanhar_lavagem: { Args: { p_token: string }; Returns: Json }
      meu_papel: { Args: Record<string, never>; Returns: Papel | null }
      gerar_convite_funcionario: { Args: { p_funcionario_id: string }; Returns: Json }
      ver_convite: { Args: { p_token: string }; Returns: Json }
      aceitar_convite: { Args: { p_token: string }; Returns: Json }
      remover_acesso_funcionario: { Args: { p_funcionario_id: string }; Returns: undefined }
      confirmar_checkin: {
        Args: { p_agendamento_id: string; p_itens: Json; p_fotos: Json }
        Returns: Json
      }
      registrar_movimento_estoque: {
        Args: {
          p_produto_id: string
          p_tipo: string
          p_quantidade: number
          p_motivo?: string | null
          p_agendamento_id?: string | null
        }
        Returns: Json
      }
      portal_lava_jato: { Args: { p_slug: string }; Returns: Json }
      portal_horarios_disponiveis: {
        Args: { p_slug: string; p_servico_id: string; p_data: string }
        Returns: Json
      }
      portal_agendar: {
        Args: {
          p_slug: string
          p_servico_id: string
          p_data: string
          p_hora: string
          p_nome: string
          p_telefone: string
          p_placa: string
          p_modelo: string
        }
        Returns: Json
      }
      agendar_rapido: {
        Args: {
          p_servico_id: string
          p_inicio: string
          p_nome: string
          p_telefone: string
          p_placa: string
          p_modelo: string
          p_cor?: string | null
          p_funcionario_id?: string | null
          p_observacoes?: string | null
        }
        Returns: Json
      }
      aceitar_solicitacao_externa: {
        Args: { p_solicitacao_id: string }
        Returns: Json
      }
      recusar_solicitacao_externa: {
        Args: { p_solicitacao_id: string }
        Returns: Json
      }
    }
    Enums: {
      status_agendamento: StatusAgendamento
      categoria_servico: CategoriaServico
    }
    CompositeTypes: { [_ in never]: never }
  }
}
