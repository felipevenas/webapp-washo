import { Gaveta } from '@/shared/ui/Gaveta'
import { Botao } from '@/shared/ui/Botao'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  funcionarioParaFormulario,
  type DadosFuncionario,
  type Funcionario,
} from '@/features/funcionarios/domain/funcionario'
import {
  useAtualizarFuncionario,
  useCriarFuncionario,
} from '@/features/funcionarios/hooks/useFuncionarios'
import { FormularioFuncionario } from '@/features/funcionarios/components/FormularioFuncionario'
import { AcessoDoFuncionario } from '@/features/funcionarios/components/AcessoDoFuncionario'

interface GavetaFuncionarioProps {
  aberto: boolean
  funcionario: Funcionario | null
  aoFechar: () => void
}

const ID_FORM = 'form-funcionario'

export function GavetaFuncionario({ aberto, funcionario, aoFechar }: GavetaFuncionarioProps) {
  const criar = useCriarFuncionario()
  const atualizar = useAtualizarFuncionario()
  const toast = useToast()
  const salvando = criar.isPending || atualizar.isPending

  function salvar(dados: DadosFuncionario) {
    const opcoes = {
      onSuccess: () => {
        toast.sucesso(funcionario ? 'Funcionário atualizado' : 'Funcionário cadastrado')
        aoFechar()
      },
      onError: (e: Error) => toast.erro('Não foi possível salvar', mensagemDeErro(e)),
    }
    if (funcionario) atualizar.mutate({ id: funcionario.id, dados }, opcoes)
    else criar.mutate(dados, opcoes)
  }

  return (
    <Gaveta
      aberta={aberto}
      aoFechar={aoFechar}
      titulo={funcionario ? funcionario.nome : 'Novo funcionário'}
      rodape={
        <>
          <Botao onClick={aoFechar}>{funcionario ? 'Fechar' : 'Cancelar'}</Botao>
          <Botao type="submit" form={ID_FORM} variante="primario" carregando={salvando}>
            {funcionario ? 'Salvar alterações' : 'Cadastrar funcionário'}
          </Botao>
        </>
      }
    >
      <FormularioFuncionario
        id={ID_FORM}
        valoresIniciais={funcionarioParaFormulario(funcionario)}
        aoEnviar={salvar}
      />
      {funcionario && <AcessoDoFuncionario funcionario={funcionario} />}
    </Gaveta>
  )
}
