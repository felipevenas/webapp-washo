import { Gaveta } from '@/shared/ui/Gaveta'
import { Botao } from '@/shared/ui/Botao'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  produtoParaFormulario,
  type DadosProduto,
  type Produto,
} from '@/features/estoque/catalogo/domain/produto'
import { useAtualizarProduto, useCriarProduto } from '@/features/estoque/catalogo/hooks/useProdutos'
import { FormularioProduto } from '@/features/estoque/catalogo/components/FormularioProduto'

interface GavetaProdutoProps {
  aberto: boolean
  produto: Produto | null
  aoFechar: () => void
}

const ID_FORM = 'form-produto'

export function GavetaProduto({ aberto, produto, aoFechar }: GavetaProdutoProps) {
  const criar = useCriarProduto()
  const atualizar = useAtualizarProduto()
  const toast = useToast()
  const salvando = criar.isPending || atualizar.isPending

  function salvar(dados: DadosProduto) {
    const opcoes = {
      onSuccess: () => {
        toast.sucesso(produto ? 'Produto atualizado' : 'Produto cadastrado')
        aoFechar()
      },
      onError: (e: Error) => toast.erro('Não foi possível salvar', mensagemDeErro(e)),
    }
    if (produto) atualizar.mutate({ id: produto.id, dados }, opcoes)
    else criar.mutate(dados, opcoes)
  }

  return (
    <Gaveta
      aberta={aberto}
      aoFechar={aoFechar}
      titulo={produto ? produto.nome : 'Novo produto'}
      rodape={
        <>
          <Botao onClick={aoFechar}>{produto ? 'Fechar' : 'Cancelar'}</Botao>
          <Botao type="submit" form={ID_FORM} variante="primario" carregando={salvando}>
            {produto ? 'Salvar alterações' : 'Cadastrar produto'}
          </Botao>
        </>
      }
    >
      <FormularioProduto
        id={ID_FORM}
        valoresIniciais={produtoParaFormulario(produto)}
        aoEnviar={salvar}
        novo={!produto}
      />
    </Gaveta>
  )
}
