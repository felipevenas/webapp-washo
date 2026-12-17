import { useState } from 'react'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { Tabela, type Coluna } from '@/shared/ui/Tabela'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useToast } from '@/shared/contexts/ToastContext'
import { ErroApi, mensagemDeErro } from '@/shared/api/erros'
import { formatarCentavos } from '@/shared/utils/moeda'
import { ROTULO_DA_UNIDADE, type Produto } from '@/features/estoque/catalogo/domain/produto'
import { useExcluirProduto, useProdutos } from '@/features/estoque/catalogo/hooks/useProdutos'
import { GavetaProduto } from '@/features/estoque/catalogo/components/GavetaProduto'

/** Aba "Produtos": insumos usados nos serviços. */
export function CatalogoProdutos() {
  const [busca, setBusca] = useState('')
  const buscaAdiada = useDebounce(busca)
  const { data: produtos, isPending, isError, refetch } = useProdutos(buscaAdiada)
  const excluir = useExcluirProduto()
  const toast = useToast()

  const [gaveta, setGaveta] = useState<{ aberto: boolean; produto: Produto | null }>({
    aberto: false,
    produto: null,
  })
  const [excluindo, setExcluindo] = useState<Produto | null>(null)

  const abrirNovo = () => setGaveta({ aberto: true, produto: null })
  const abrir = (produto: Produto) => setGaveta({ aberto: true, produto })

  const colunas: Coluna<Produto>[] = [
    { titulo: 'Nome', celula: (p) => <span className="t-body-strong">{p.nome}</span> },
    { titulo: 'Unidade', celula: (p) => ROTULO_DA_UNIDADE[p.unidade] },
    {
      titulo: 'Custo',
      numerica: true,
      celula: (p) =>
        p.custo_centavos === null ? (
          <span className="ws-muted">—</span>
        ) : (
          formatarCentavos(p.custo_centavos)
        ),
    },
    {
      titulo: 'Ações',
      largura: '96px',
      celula: (p) => (
        <div className="app-acoes-linha" onClick={(e) => e.stopPropagation()}>
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="editar"
            aria-label={`Editar ${p.nome}`}
            onClick={() => abrir(p)}
          />
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="lixeira"
            aria-label={`Excluir ${p.nome}`}
            onClick={() => setExcluindo(p)}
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
          icone="buscar"
          type="search"
          placeholder="Nome do produto"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <Botao variante="primario" icone="mais" onClick={abrirNovo}>
          Novo produto
        </Botao>
      </div>

      {isPending ? (
        <EsqueletoDeLista rotulo="Carregando produtos" />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar os produtos"
          texto="Verifique a conexão e tente de novo."
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : produtos.length === 0 ? (
        buscaAdiada ? (
          <EstadoVazio
            titulo="Nenhum produto encontrado"
            texto={`Nada com “${buscaAdiada}”. Confira a grafia ou limpe a busca.`}
            acao={<Botao onClick={() => setBusca('')}>Limpar busca</Botao>}
          />
        ) : (
          <EstadoVazio
            titulo="Nenhum produto ainda"
            texto="Cadastre shampoo, cera e outros insumos para saber o que cada serviço consome."
            acao={
              <Botao variante="primario" icone="mais" onClick={abrirNovo}>
                Novo produto
              </Botao>
            }
          />
        )
      ) : (
        <Tabela
          legenda="Produtos"
          colunas={colunas}
          itens={produtos}
          chave={(p) => p.id}
          selecionado={gaveta.aberto ? gaveta.produto?.id : null}
          aoAbrir={abrir}
        />
      )}

      <GavetaProduto
        aberto={gaveta.aberto}
        produto={gaveta.produto}
        aoFechar={() => setGaveta({ aberto: false, produto: null })}
      />

      <DialogoConfirmacao
        aberto={Boolean(excluindo)}
        titulo={`Excluir o produto ${excluindo?.nome ?? ''}?`}
        texto="O produto sai do cadastro. Se ele estiver na lista de algum serviço, a exclusão é bloqueada: remova-o desses serviços antes."
        rotuloCancelar="Manter produto"
        rotuloConfirmar="Excluir produto"
        confirmando={excluir.isPending}
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={() =>
          excluindo &&
          excluir.mutate(excluindo.id, {
            onSuccess: () => toast.sucesso('Produto excluído'),
            onError: (e) =>
              toast.erro(
                'Não foi possível excluir',
                e instanceof ErroApi && e.codigo === '23503'
                  ? 'Este produto é usado em serviços. Remova-o dos serviços e tente de novo.'
                  : mensagemDeErro(e),
              ),
            onSettled: () => setExcluindo(null),
          })
        }
      />
    </>
  )
}
