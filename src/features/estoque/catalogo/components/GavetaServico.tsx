import { Gaveta } from '@/shared/ui/Gaveta'
import { Botao } from '@/shared/ui/Botao'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  servicoParaFormulario,
  type DadosServico,
  type Servico,
} from '@/features/estoque/catalogo/domain/servico'
import { useAtualizarServico, useCriarServico } from '@/features/estoque/catalogo/hooks/useServicos'
import { FormularioServico } from '@/features/estoque/catalogo/components/FormularioServico'
import { ProdutosDoServico } from '@/features/estoque/catalogo/components/ProdutosDoServico'

interface GavetaServicoProps {
  aberto: boolean
  servico: Servico | null
  aoFechar: () => void
  /** Depois de criar, a gaveta continua aberta no serviço novo para vincular produtos. */
  aoCriar: (servico: Servico) => void
}

const ID_FORM = 'form-servico'

export function GavetaServico({ aberto, servico, aoFechar, aoCriar }: GavetaServicoProps) {
  const criar = useCriarServico()
  const atualizar = useAtualizarServico()
  const toast = useToast()
  const salvando = criar.isPending || atualizar.isPending

  function salvar(dados: DadosServico) {
    const erro = (e: Error) => toast.erro('Não foi possível salvar', mensagemDeErro(e))
    if (servico) {
      atualizar.mutate(
        { id: servico.id, dados },
        { onSuccess: () => toast.sucesso('Serviço atualizado'), onError: erro },
      )
    } else {
      criar.mutate(dados, {
        onSuccess: (novo) => {
          toast.sucesso('Serviço cadastrado', 'Agora informe os produtos que ele usa.')
          aoCriar(novo)
        },
        onError: erro,
      })
    }
  }

  return (
    <Gaveta
      aberta={aberto}
      aoFechar={aoFechar}
      titulo={servico ? servico.nome : 'Novo serviço'}
      rodape={
        <>
          <Botao onClick={aoFechar}>{servico ? 'Fechar' : 'Cancelar'}</Botao>
          <Botao type="submit" form={ID_FORM} variante="primario" carregando={salvando}>
            {servico ? 'Salvar alterações' : 'Cadastrar serviço'}
          </Botao>
        </>
      }
    >
      <FormularioServico
        id={ID_FORM}
        valoresIniciais={servicoParaFormulario(servico)}
        aoEnviar={salvar}
      />
      {servico && <ProdutosDoServico servicoId={servico.id} />}
    </Gaveta>
  )
}
