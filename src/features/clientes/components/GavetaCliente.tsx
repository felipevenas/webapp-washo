import { Gaveta } from '@/shared/ui/Gaveta'
import { Botao } from '@/shared/ui/Botao'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  clienteParaFormulario,
  type Cliente,
  type DadosCliente,
} from '@/features/clientes/domain/cliente'
import { useAtualizarCliente, useCriarCliente } from '@/features/clientes/hooks/useClientes'
import { FormularioCliente } from '@/features/clientes/components/FormularioCliente'
import { VeiculosDoCliente } from '@/features/clientes/components/VeiculosDoCliente'

interface GavetaClienteProps {
  aberto: boolean
  cliente: Cliente | null
  aoFechar: () => void
  /** Depois de criar, a gaveta continua aberta no cliente novo para cadastrar veículos. */
  aoCriar: (cliente: Cliente) => void
}

const ID_FORM = 'form-cliente'

export function GavetaCliente({ aberto, cliente, aoFechar, aoCriar }: GavetaClienteProps) {
  const criar = useCriarCliente()
  const atualizar = useAtualizarCliente()
  const toast = useToast()
  const salvando = criar.isPending || atualizar.isPending

  function salvar(dados: DadosCliente) {
    const erro = (e: Error) => toast.erro('Não foi possível salvar', mensagemDeErro(e))
    if (cliente) {
      atualizar.mutate(
        { id: cliente.id, dados },
        { onSuccess: () => toast.sucesso('Cliente atualizado'), onError: erro },
      )
    } else {
      criar.mutate(dados, {
        onSuccess: (novo) => {
          toast.sucesso('Cliente cadastrado', 'Agora adicione os veículos dele.')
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
      titulo={cliente ? cliente.nome : 'Novo cliente'}
      rodape={
        <>
          <Botao onClick={aoFechar}>{cliente ? 'Fechar' : 'Cancelar'}</Botao>
          <Botao type="submit" form={ID_FORM} variante="primario" carregando={salvando}>
            {cliente ? 'Salvar alterações' : 'Cadastrar cliente'}
          </Botao>
        </>
      }
    >
      <FormularioCliente
        id={ID_FORM}
        valoresIniciais={clienteParaFormulario(cliente)}
        aoEnviar={salvar}
      />
      {cliente && <VeiculosDoCliente clienteId={cliente.id} />}
    </Gaveta>
  )
}
