import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CampoAreaTexto, CampoSelecao, CampoTexto } from '@/shared/ui/Campo'
import { formatarCentavos } from '@/shared/utils/moeda'
import { formatarDuracao } from '@/shared/utils/datas'
import {
  copiarDoServico,
  esquemaAgendamento,
  type DadosAgendamento,
  type OpcaoCliente,
  type OpcaoFuncionario,
  type OpcaoServico,
} from '@/features/agendamentos/domain/agendamento'

interface FormularioAgendamentoProps {
  id: string
  valoresIniciais: DadosAgendamento
  clientes: OpcaoCliente[]
  servicos: OpcaoServico[]
  funcionarios: OpcaoFuncionario[]
  aoEnviar: (dados: DadosAgendamento) => void
}

/** Só o formulário; o botão de envio fica no rodapé da gaveta (`form={id}`). */
export function FormularioAgendamento({
  id,
  valoresIniciais,
  clientes,
  servicos,
  funcionarios,
  aoEnviar,
}: FormularioAgendamentoProps) {
  const { register, control, handleSubmit, setValue, formState } = useForm<DadosAgendamento>({
    resolver: zodResolver(esquemaAgendamento),
    defaultValues: valoresIniciais,
  })
  const { errors } = formState
  const [clienteId, servicoId, duracao] = useWatch({
    control,
    name: ['cliente_id', 'servico_id', 'duracao_minutos'],
  })

  // Inativos somem das opções, exceto o que já está no agendamento em edição.
  const servicosVisiveis = servicos.filter((s) => s.ativo || s.id === valoresIniciais.servico_id)
  const funcionariosVisiveis = funcionarios.filter(
    (f) => f.ativo || f.id === valoresIniciais.funcionario_id,
  )
  const veiculos = clientes.find((c) => c.id === clienteId)?.veiculos ?? []
  const clienteSemVeiculo = Boolean(clienteId) && veiculos.length === 0

  const campoCliente = register('cliente_id', {
    onChange: (e: { target: { value: string } }) => {
      // Veículo é sempre do cliente escolhido; com um só, já vem selecionado.
      const doCliente = clientes.find((c) => c.id === e.target.value)?.veiculos ?? []
      setValue('veiculo_id', doCliente.length === 1 ? doCliente[0]!.id : '')
    },
  })

  const campoServico = register('servico_id', {
    onChange: (e: { target: { value: string } }) => {
      const servico = servicos.find((s) => s.id === e.target.value)
      if (!servico) return
      const copia = copiarDoServico(servico)
      setValue('preco', copia.preco, { shouldValidate: Boolean(errors.preco) })
      setValue('duracao_minutos', copia.duracao_minutos)
    },
  })

  return (
    <form id={id} className="app-form" onSubmit={handleSubmit(aoEnviar)} noValidate>
      <CampoSelecao
        rotulo="Cliente"
        obrigatorio
        placeholder="Selecione o cliente"
        erro={errors.cliente_id?.message}
        ajuda={
          clientes.length === 0 ? 'Cadastre o cliente em Clientes antes de agendar.' : undefined
        }
        {...campoCliente}
      >
        {clientes.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nome}
          </option>
        ))}
      </CampoSelecao>

      <CampoSelecao
        rotulo="Veículo"
        obrigatorio
        placeholder="Selecione o veículo"
        disabled={!clienteId || clienteSemVeiculo}
        erro={errors.veiculo_id?.message}
        ajuda={
          clienteSemVeiculo
            ? 'Este cliente não tem veículo. Cadastre a placa em Clientes.'
            : !clienteId
              ? 'Escolha o cliente primeiro.'
              : undefined
        }
        {...register('veiculo_id')}
      >
        {veiculos.map((v) => (
          <option key={v.id} value={v.id}>
            {v.placa} · {v.modelo}
          </option>
        ))}
      </CampoSelecao>

      <CampoSelecao
        rotulo="Serviço"
        obrigatorio
        placeholder="Selecione o serviço"
        erro={errors.servico_id?.message}
        ajuda={
          servicosVisiveis.length === 0
            ? 'Cadastre um serviço em Serviços antes de agendar.'
            : servicoId
              ? `Duração prevista: ${formatarDuracao(duracao)}.`
              : undefined
        }
        {...campoServico}
      >
        {servicosVisiveis.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nome} · {formatarCentavos(s.preco_centavos)} · {formatarDuracao(s.duracao_minutos)}
          </option>
        ))}
      </CampoSelecao>

      <div className="app-form__grade">
        <CampoTexto
          rotulo="Início"
          type="datetime-local"
          obrigatorio
          erro={errors.inicio?.message}
          {...register('inicio')}
        />
        <CampoTexto
          rotulo="Valor (R$)"
          obrigatorio
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          erro={errors.preco?.message}
          ajuda="Copiado do serviço; ajuste se combinou outro valor."
          {...register('preco')}
        />
      </div>

      <CampoSelecao
        rotulo="Funcionário"
        placeholder="Sem funcionário definido"
        erro={errors.funcionario_id?.message}
        {...register('funcionario_id')}
      >
        {funcionariosVisiveis.map((f) => (
          <option key={f.id} value={f.id}>
            {f.nome}
          </option>
        ))}
      </CampoSelecao>

      <CampoAreaTexto
        rotulo="Observações"
        placeholder="Algo que a equipe precise saber"
        erro={errors.observacoes?.message}
        {...register('observacoes')}
      />
    </form>
  )
}
