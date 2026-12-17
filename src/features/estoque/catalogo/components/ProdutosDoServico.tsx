import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Botao } from '@/shared/ui/Botao'
import { CampoSelecao, CampoTexto } from '@/shared/ui/Campo'
import { FoamLoader } from '@/shared/ui/Carregando'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  esquemaProdutoDoServico,
  formatarQuantidade,
  quantidadeParaTexto,
  type DadosProdutoDoServico,
  type EntradaProdutoDoServico,
  type Produto,
  type ProdutoDoServico,
} from '@/features/estoque/catalogo/domain/produto'
import { useProdutos } from '@/features/estoque/catalogo/hooks/useProdutos'
import {
  useDesvincularProduto,
  useProdutosDoServico,
  useSalvarProdutoDoServico,
} from '@/features/estoque/catalogo/hooks/useProdutosDoServico'

function FormularioProdutoDoServico({
  servicoId,
  vinculo,
  disponiveis,
  aoConcluir,
}: {
  servicoId: string
  vinculo?: ProdutoDoServico
  /** Produtos que ainda podem ser escolhidos (os já vinculados ficam de fora). */
  disponiveis: Produto[]
  aoConcluir: () => void
}) {
  const salvar = useSalvarProdutoDoServico(servicoId)
  const toast = useToast()
  const { register, control, handleSubmit, formState } = useForm<
    EntradaProdutoDoServico,
    unknown,
    DadosProdutoDoServico
  >({
    resolver: zodResolver(esquemaProdutoDoServico),
    defaultValues: vinculo
      ? { produtoId: vinculo.produto_id, quantidade: quantidadeParaTexto(vinculo.quantidade) }
      : { produtoId: '', quantidade: '' },
  })
  const { errors } = formState
  const produtoId = useWatch({ control, name: 'produtoId' })
  const unidade = vinculo?.produtos?.unidade ?? disponiveis.find((p) => p.id === produtoId)?.unidade

  // Formulário aninhado na gaveta: não usa <form> para não submeter o do serviço.
  const enviar = handleSubmit((dados) =>
    salvar.mutate(
      { dados, editando: Boolean(vinculo) },
      {
        onSuccess: () => {
          toast.sucesso(vinculo ? 'Quantidade atualizada' : 'Produto vinculado')
          aoConcluir()
        },
        onError: (e) => toast.erro('Não foi possível salvar o produto', mensagemDeErro(e)),
      },
    ),
  )

  return (
    <div className="ws-card app-form" style={{ padding: 'var(--space-4)' }}>
      <div className="app-form__grade">
        {vinculo ? (
          <CampoTexto
            rotulo="Produto"
            value={vinculo.produtos?.nome ?? 'Produto'}
            readOnly
            disabled
          />
        ) : (
          <CampoSelecao
            rotulo="Produto"
            obrigatorio
            placeholder="Selecione o produto"
            erro={errors.produtoId?.message}
            {...register('produtoId')}
          >
            {disponiveis.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} ({p.unidade})
              </option>
            ))}
          </CampoSelecao>
        )}
        <CampoTexto
          rotulo="Quantidade"
          obrigatorio
          inputMode="decimal"
          autoComplete="off"
          placeholder="Ex.: 1,5"
          ajuda={
            unidade
              ? `Quantidade em ${unidade} usada por serviço.`
              : 'Quanto do produto cada serviço usa.'
          }
          erro={errors.quantidade?.message}
          {...register('quantidade')}
        />
      </div>
      <div className="app-cabecalho__acoes">
        <Botao pequeno onClick={aoConcluir}>
          Cancelar
        </Botao>
        <Botao
          pequeno
          variante="primario"
          carregando={salvar.isPending}
          onClick={() => void enviar()}
        >
          {vinculo ? 'Salvar quantidade' : 'Vincular produto'}
        </Botao>
      </div>
    </div>
  )
}

/** Produtos usados no serviço (N:N com quantidade), editados dentro da gaveta do serviço. */
export function ProdutosDoServico({ servicoId }: { servicoId: string }) {
  const { data: vinculos, isPending, isError } = useProdutosDoServico(servicoId)
  const { data: produtos, isPending: carregandoProdutos } = useProdutos('')
  const desvincular = useDesvincularProduto(servicoId)
  const toast = useToast()
  const [editando, setEditando] = useState<ProdutoDoServico | 'novo' | null>(null)
  const [removendo, setRemovendo] = useState<ProdutoDoServico | null>(null)

  const vinculados = new Set(vinculos?.map((v) => v.produto_id))
  const disponiveis = (produtos ?? []).filter((p) => !vinculados.has(p.id))
  const semCatalogo = !carregandoProdutos && produtos?.length === 0
  const nomeRemovendo = removendo?.produtos?.nome ?? 'produto'

  return (
    <section className="app-form__secao" aria-labelledby="titulo-produtos-usados">
      <div className="app-barra">
        <h3 id="titulo-produtos-usados" className="t-overline ws-muted app-sem-margem">
          Produtos usados
        </h3>
        {!editando && disponiveis.length > 0 && (
          <Botao pequeno variante="fantasma" icone="mais" onClick={() => setEditando('novo')}>
            Vincular produto
          </Botao>
        )}
      </div>

      {isPending && <FoamLoader rotulo="Carregando produtos do serviço" />}
      {isError && (
        <p className="ws-help ws-help--error">Não foi possível carregar os produtos do serviço.</p>
      )}
      {vinculos?.length === 0 && !editando && (
        <p className="ws-muted app-sem-margem">
          {semCatalogo
            ? 'Cadastre produtos na aba Produtos para vinculá-los aqui.'
            : 'Nenhum produto vinculado. Informe o que este serviço consome.'}
        </p>
      )}

      {vinculos?.map((v) =>
        editando !== 'novo' && editando?.produto_id === v.produto_id ? (
          <FormularioProdutoDoServico
            key={v.produto_id}
            servicoId={servicoId}
            vinculo={v}
            disponiveis={disponiveis}
            aoConcluir={() => setEditando(null)}
          />
        ) : (
          <div key={v.produto_id} className="app-barra">
            <div>
              <div className="t-body-strong">{v.produtos?.nome ?? 'Produto'}</div>
              {v.produtos && (
                <div className="t-caption ws-muted t-num">
                  {formatarQuantidade(v.quantidade, v.produtos.unidade)} por serviço
                </div>
              )}
            </div>
            <div className="app-acoes-linha">
              <Botao
                pequeno
                apenasIcone
                variante="fantasma"
                icone="editar"
                aria-label={`Editar quantidade de ${v.produtos?.nome ?? 'produto'}`}
                onClick={() => setEditando(v)}
              />
              <Botao
                pequeno
                apenasIcone
                variante="fantasma"
                icone="lixeira"
                aria-label={`Remover ${v.produtos?.nome ?? 'produto'} do serviço`}
                onClick={() => setRemovendo(v)}
              />
            </div>
          </div>
        ),
      )}

      {editando === 'novo' && (
        <FormularioProdutoDoServico
          servicoId={servicoId}
          disponiveis={disponiveis}
          aoConcluir={() => setEditando(null)}
        />
      )}

      <DialogoConfirmacao
        aberto={Boolean(removendo)}
        titulo={`Remover ${nomeRemovendo} deste serviço?`}
        texto="O produto continua no cadastro; só deixa de ser contado neste serviço."
        rotuloCancelar="Manter produto"
        rotuloConfirmar="Remover produto"
        confirmando={desvincular.isPending}
        aoCancelar={() => setRemovendo(null)}
        aoConfirmar={() =>
          removendo &&
          desvincular.mutate(removendo.produto_id, {
            onSuccess: () => toast.sucesso('Produto removido do serviço'),
            onError: (e) => toast.erro('Não foi possível remover', mensagemDeErro(e)),
            onSettled: () => setRemovendo(null),
          })
        }
      />
    </section>
  )
}
