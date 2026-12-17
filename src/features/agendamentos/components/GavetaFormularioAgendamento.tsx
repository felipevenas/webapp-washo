import { useState } from 'react'
import { Gaveta } from '@/shared/ui/Gaveta'
import { Botao } from '@/shared/ui/Botao'
import { FoamLoader } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  agendamentoParaFormulario,
  type Agendamento,
  type DadosAgendamento,
} from '@/features/agendamentos/domain/agendamento'
import {
  useAtualizarAgendamento,
  useCriarAgendamento,
} from '@/features/agendamentos/hooks/useAgendamentos'
import {
  useOpcoesClientes,
  useOpcoesFuncionarios,
  useOpcoesServicos,
} from '@/features/agendamentos/hooks/useOpcoesDoAgendamento'
import { FormularioAgendamento } from '@/features/agendamentos/components/FormularioAgendamento'

interface GavetaFormularioAgendamentoProps {
  /** null = novo agendamento. */
  agendamento: Agendamento | null
  /** Sugestão de início para novo agendamento (clique em horário livre). */
  inicioSugerido?: Date | null
  aoFechar: () => void
  /** Depois de salvar, a página abre o agendamento salvo (com o link do cliente). */
  aoSalvar: (salvo: Agendamento) => void
}

const ID_FORM = 'form-agendamento'

/** Montado só enquanto aberto: os valores iniciais são calculados uma vez. */
export function GavetaFormularioAgendamento({
  agendamento,
  inicioSugerido,
  aoFechar,
  aoSalvar,
}: GavetaFormularioAgendamentoProps) {
  const [valoresIniciais] = useState(() =>
    agendamentoParaFormulario(agendamento, inicioSugerido ?? new Date()),
  )
  const clientes = useOpcoesClientes()
  const servicos = useOpcoesServicos()
  const funcionarios = useOpcoesFuncionarios()
  const criar = useCriarAgendamento()
  const atualizar = useAtualizarAgendamento()
  const toast = useToast()
  const salvando = criar.isPending || atualizar.isPending

  const consultas = [clientes, servicos, funcionarios]
  const carregando = consultas.some((c) => c.isPending)
  const falhou = consultas.some((c) => c.isError)

  function salvar(dados: DadosAgendamento) {
    const erro = (e: Error) => toast.erro('Não foi possível salvar', mensagemDeErro(e))
    if (agendamento) {
      atualizar.mutate(
        { id: agendamento.id, dados },
        {
          onSuccess: (salvo) => {
            toast.sucesso('Agendamento atualizado')
            aoSalvar(salvo)
          },
          onError: erro,
        },
      )
    } else {
      criar.mutate(dados, {
        onSuccess: (novo) => {
          toast.sucesso(
            'Agendamento criado',
            'O link de acompanhamento do cliente já está disponível no agendamento.',
          )
          aoSalvar(novo)
        },
        onError: erro,
      })
    }
  }

  return (
    <Gaveta
      aberta
      aoFechar={aoFechar}
      titulo={agendamento ? 'Editar agendamento' : 'Novo agendamento'}
      rodape={
        <>
          <Botao onClick={aoFechar}>Cancelar</Botao>
          <Botao
            type="submit"
            form={ID_FORM}
            variante="primario"
            carregando={salvando}
            disabled={carregando || falhou}
          >
            {agendamento ? 'Salvar alterações' : 'Criar agendamento'}
          </Botao>
        </>
      }
    >
      {carregando ? (
        <FoamLoader rotulo="Carregando clientes e serviços" />
      ) : falhou ? (
        <EstadoVazio
          erro
          semCartao
          titulo="Não foi possível carregar o formulário"
          texto="Verifique a conexão e tente de novo."
          acao={
            <Botao onClick={() => consultas.forEach((c) => void c.refetch())}>Tentar de novo</Botao>
          }
        />
      ) : (
        <FormularioAgendamento
          id={ID_FORM}
          valoresIniciais={valoresIniciais}
          clientes={clientes.data ?? []}
          servicos={servicos.data ?? []}
          funcionarios={funcionarios.data ?? []}
          aoEnviar={salvar}
        />
      )}
    </Gaveta>
  )
}
