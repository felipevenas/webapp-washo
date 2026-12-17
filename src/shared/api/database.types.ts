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

export type StatusAgendamento = 'aguardando' | 'em_lavagem' | 'finalizacao' | 'pronto' | 'cancelado'
export type CategoriaServico = 'basico' | 'premium' | 'detalhamento'
export type UnidadeProduto = 'un' | 'ml' | 'l' | 'g' | 'kg'

export type LavaJatoRow = {
  id: string
  dono_id: string
  nome: string
  telefone: string | null
  cidade: string | null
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
  criado_em: string
  atualizado_em: string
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
      lava_jatos: Tabela<LavaJatoRow, 'dono_id' | 'nome'>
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
      produtos: Tabela<ProdutoRow, 'lava_jato_id' | 'nome'>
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
    }
    Enums: {
      status_agendamento: StatusAgendamento
      categoria_servico: CategoriaServico
    }
    CompositeTypes: { [_ in never]: never }
  }
}
