import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Botao } from '@/shared/ui/Botao'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { CampoSelecao, CampoTexto } from '@/shared/ui/Campo'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { Gaveta } from '@/shared/ui/Gaveta'
import { Segmentado } from '@/shared/ui/Segmentado'
import { Tabela, type Coluna } from '@/shared/ui/Tabela'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import type { ProdutoRow } from '@/shared/api/database.types'
import {
  ROTULO_MOVIMENTO,
  esquemaMinimo,
  esquemaMovimento,
  filtrarProdutos,
  formatarQuantidade,
  produtoEmAlerta,
  quantidadeParaTexto,
  resumoBaixoEstoque,
  type DadosMinimo,
  type DadosMovimento,
  type EntradaMinimo,
  type EntradaMovimento,
  type FiltroEstoque,
  type TipoMovimento,
} from '@/features/estoque/domain/estoque'
import {
  useAtualizarMinimo,
  useProdutosEstoque,
  useRegistrarMovimento,
} from '@/features/estoque/hooks/useEstoque'
import { CatalogoProdutos } from '@/features/estoque/catalogo/components/CatalogoProdutos'
import { CatalogoServicos } from '@/features/estoque/catalogo/components/CatalogoServicos'
import '@/features/estoque/components/estoque.css'

const FILTROS = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'baixo', rotulo: 'Estoque baixo' },
] as const

function GavetaMovimento({
  produto,
  aoFechar,
}: {
  produto: ProdutoRow
  aoFechar: () => void
}) {
  const registrar = useRegistrarMovimento()
  const toast = useToast()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EntradaMovimento, unknown, DadosMovimento>({
    resolver: zodResolver(esquemaMovimento),
    defaultValues: { tipo: 'entrada', quantidade: '', motivo: '' },
  })
  const tipo = useWatch({ control, name: 'tipo' }) as TipoMovimento

  function enviar(dados: DadosMovimento) {
    registrar.mutate(
      { produtoId: produto.id, dados },
      {
        onSuccess: (novoSaldo) => {
          toast.sucesso(
            'Movimento registrado',
            `Saldo de ${produto.nome}: ${formatarQuantidade(novoSaldo, produto.unidade)}.`,
          )
          aoFechar()
        },
        onError: (e) => toast.erro('Não foi possível movimentar', mensagemDeErro(e)),
      },
    )
  }

  return (
    <Gaveta
      aberta
      aoFechar={aoFechar}
      titulo={produto.nome}
      topo={<span className="t-overline ws-muted">Movimento de estoque</span>}
      aposTitulo={
        <span className="t-body-strong">
          Saldo atual: {formatarQuantidade(produto.estoque_atual, produto.unidade)}
        </span>
      }
      rodape={
        <>
          <Botao onClick={aoFechar}>Cancelar</Botao>
          <Botao
            type="submit"
            form="form-movimento-estoque"
            variante="primario"
            carregando={registrar.isPending}
          >
            Registrar movimento
          </Botao>
        </>
      }
    >
      <form
        id="form-movimento-estoque"
        className="app-form"
        onSubmit={handleSubmit(enviar)}
        noValidate
      >
        <CampoSelecao
          rotulo="Tipo de movimento"
          obrigatorio
          ajuda={
            tipo === 'entrada'
              ? 'Soma a quantidade ao saldo.'
              : tipo === 'saida'
                ? 'Subtrai a quantidade do saldo; não permite ficar negativo.'
                : 'Define o saldo exatamente como a quantidade informada.'
          }
          erro={errors.tipo?.message}
          {...register('tipo')}
        >
          <option value="entrada">{ROTULO_MOVIMENTO.entrada}</option>
          <option value="saida">{ROTULO_MOVIMENTO.saida}</option>
          <option value="ajuste">{ROTULO_MOVIMENTO.ajuste}</option>
        </CampoSelecao>
        <CampoTexto
          rotulo={`Quantidade (${produto.unidade})`}
          obrigatorio
          inputMode="decimal"
          placeholder="Ex.: 2 ou 1,5"
          erro={errors.quantidade?.message}
          {...register('quantidade')}
        />
        <CampoTexto
          rotulo="Motivo"
          placeholder="Ex.: compra, uso na lavagem, contagem"
          erro={errors.motivo?.message}
          {...register('motivo')}
        />
      </form>
    </Gaveta>
  )
}

function GavetaMinimo({
  produto,
  aoFechar,
}: {
  produto: ProdutoRow
  aoFechar: () => void
}) {
  const salvar = useAtualizarMinimo()
  const toast = useToast()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EntradaMinimo, unknown, DadosMinimo>({
    resolver: zodResolver(esquemaMinimo),
    defaultValues: { estoque_minimo: quantidadeParaTexto(produto.estoque_minimo) },
  })

  function enviar(dados: DadosMinimo) {
    salvar.mutate(
      { produtoId: produto.id, minimo: dados.estoque_minimo },
      {
        onSuccess: () => {
          toast.sucesso('Estoque mínimo atualizado')
          aoFechar()
        },
        onError: (e) => toast.erro('Não foi possível salvar', mensagemDeErro(e)),
      },
    )
  }

  return (
    <Gaveta
      aberta
      aoFechar={aoFechar}
      titulo={`Mínimo de ${produto.nome}`}
      rodape={
        <>
          <Botao onClick={aoFechar}>Cancelar</Botao>
          <Botao
            type="submit"
            form="form-minimo-estoque"
            variante="primario"
            carregando={salvar.isPending}
          >
            Salvar mínimo
          </Botao>
        </>
      }
    >
      <form id="form-minimo-estoque" className="app-form" onSubmit={handleSubmit(enviar)} noValidate>
        <CampoTexto
          rotulo={`Estoque mínimo (${produto.unidade})`}
          obrigatorio
          inputMode="decimal"
          ajuda="Com saldo igual ou abaixo do mínimo, o produto entra em estoque baixo."
          erro={errors.estoque_minimo?.message}
          {...register('estoque_minimo')}
        />
      </form>
    </Gaveta>
  )
}

function AbaEstoque({ aoAbrirProdutos }: { aoAbrirProdutos: () => void }) {
  const {
    data: produtos = [],
    isPending,
    isError,
    error,
    refetch,
  } = useProdutosEstoque()
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState<FiltroEstoque>('todos')
  const [movimentandoId, setMovimentandoId] = useState<string | null>(null)
  const [editandoMinimoId, setEditandoMinimoId] = useState<string | null>(null)
  const movimentando = produtos.find((p) => p.id === movimentandoId) ?? null
  const editandoMinimo = produtos.find((p) => p.id === editandoMinimoId) ?? null

  const filtrados = filtrarProdutos(produtos, busca, filtro)
  const resumo = resumoBaixoEstoque(produtos)

  const colunas: Coluna<ProdutoRow>[] = [
    {
      titulo: 'Produto',
      celula: (p) => <span className="t-body-strong">{p.nome}</span>,
    },
    {
      titulo: 'Saldo',
      numerica: true,
      largura: '120px',
      celula: (p) => formatarQuantidade(p.estoque_atual, p.unidade),
    },
    {
      titulo: 'Mínimo',
      numerica: true,
      largura: '112px',
      celula: (p) => formatarQuantidade(p.estoque_minimo, p.unidade),
    },
    {
      titulo: 'Situação',
      largura: '112px',
      celula: (p) =>
        produtoEmAlerta(p) ? (
          <span className="app-estoque__baixo">Estoque baixo</span>
        ) : (
          <span className="app-estoque__ok">OK</span>
        ),
    },
    {
      titulo: 'Ações',
      largura: '176px',
      celula: (p) => (
        <div className="app-acoes-linha">
          <Botao pequeno variante="secundario" onClick={() => setMovimentandoId(p.id)}>
            Movimentar
          </Botao>
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="editar"
            aria-label={`Editar estoque mínimo de ${p.nome}`}
            onClick={() => setEditandoMinimoId(p.id)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <div className="app-barra">
        <CampoTexto
          rotulo="Buscar produto"
          type="search"
          icone="buscar"
          placeholder="Nome do produto"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <Segmentado
          rotulo="Filtro de estoque"
          opcoes={FILTROS}
          valor={filtro}
          aoMudar={setFiltro}
          pequeno
        />
      </div>

      {isPending ? (
        <EsqueletoDeLista rotulo="Carregando estoque" linhas={6} />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar o estoque"
          texto={mensagemDeErro(error)}
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : produtos.length === 0 ? (
        <EstadoVazio
          titulo="Nenhum produto cadastrado"
          texto="Cadastre os produtos no catálogo para controlar o estoque."
          acao={
            <Botao variante="secundario" onClick={aoAbrirProdutos}>
              Cadastrar produto
            </Botao>
          }
        />
      ) : filtrados.length === 0 ? (
        <EstadoVazio
          titulo="Nenhum produto encontrado"
          texto="Ajuste a busca ou o filtro para ver o restante do estoque."
          acao={
            <Botao
              onClick={() => {
                setBusca('')
                setFiltro('todos')
              }}
            >
              Limpar filtros
            </Botao>
          }
        />
      ) : (
        <>
          <p className="t-caption ws-muted app-sem-margem" aria-live="polite">
            {resumo.baixos === 0
              ? 'Nenhum produto com estoque baixo.'
              : `${resumo.baixos} de ${resumo.total} produtos com estoque baixo.`}
          </p>
          <Tabela
            legenda="Produtos em estoque"
            colunas={colunas}
            itens={filtrados}
            chave={(p) => p.id}
          />
        </>
      )}

      {movimentando && (
        <GavetaMovimento
          key={`mov-${movimentando.id}`}
          produto={movimentando}
          aoFechar={() => setMovimentandoId(null)}
        />
      )}
      {editandoMinimo && (
        <GavetaMinimo
          key={`min-${editandoMinimo.id}`}
          produto={editandoMinimo}
          aoFechar={() => setEditandoMinimoId(null)}
        />
      )}
    </>
  )
}

type AbaEstoque = 'estoque' | 'produtos' | 'servicos'

const ABAS_ESTOQUE = [
  { valor: 'estoque', rotulo: 'Estoque' },
  { valor: 'produtos', rotulo: 'Produtos' },
  { valor: 'servicos', rotulo: 'Serviços e preços' },
] as const satisfies readonly { valor: AbaEstoque; rotulo: string }[]

export default function PaginaEstoque() {
  const [aba, setAba] = useState<AbaEstoque>('estoque')
  const rotuloAba = ABAS_ESTOQUE.find((a) => a.valor === aba)?.rotulo ?? 'Estoque'

  return (
    <>
      <CabecalhoPagina
        titulo="Estoque e catálogo"
        descricao="Saldo dos produtos, cadastro de insumos e preços dos serviços."
      />
      <Segmentado
        abas
        rotulo="Estoque e catálogo"
        opcoes={ABAS_ESTOQUE}
        valor={aba}
        aoMudar={setAba}
        idPainel={(valor) => `painel-estoque-${valor}`}
      />
      <div
        role="tabpanel"
        id={`painel-estoque-${aba}`}
        aria-label={rotuloAba}
        className="app-painel-aba"
      >
        {aba === 'estoque' && <AbaEstoque aoAbrirProdutos={() => setAba('produtos')} />}
        {aba === 'produtos' && <CatalogoProdutos />}
        {aba === 'servicos' && <CatalogoServicos />}
      </div>
    </>
  )
}
