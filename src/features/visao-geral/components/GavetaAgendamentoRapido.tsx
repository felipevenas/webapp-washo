import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Botao } from '@/shared/ui/Botao'
import { CampoAreaTexto, CampoSelecao, CampoTexto } from '@/shared/ui/Campo'
import { CampoPlaca } from '@/shared/ui/CampoPlaca'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { FoamLoader } from '@/shared/ui/Carregando'
import { Gaveta } from '@/shared/ui/Gaveta'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import { formatarCentavos } from '@/shared/utils/moeda'
import { formatarDuracao } from '@/shared/utils/datas'
import { mascararTelefone } from '@/shared/utils/telefone'
import {
  esquemaAgendamentoRapido,
  inicioSugeridoRapido,
  mensagemErroAgendamentoRapido,
  type DadosAgendamentoRapido,
  type EntradaAgendamentoRapido,
} from '@/features/visao-geral/domain/agendamentoRapido'
import {
  useCriarAgendamentoRapido,
  useOpcoesAgendamentoRapido,
} from '@/features/visao-geral/hooks/useAgendamentoRapido'

const ID_FORM = 'form-agendamento-rapido'

export function GavetaAgendamentoRapido({ aoFechar }: { aoFechar: () => void }) {
  const { data, isPending, isError, error, refetch } = useOpcoesAgendamentoRapido()
  const criar = useCriarAgendamentoRapido()
  const toast = useToast()
  const [erroGeral, setErroGeral] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EntradaAgendamentoRapido, unknown, DadosAgendamentoRapido>({
    resolver: zodResolver(esquemaAgendamentoRapido),
    defaultValues: {
      servico_id: '',
      inicio: inicioSugeridoRapido(),
      nome: '',
      telefone: '',
      placa: '',
      modelo: '',
      cor: '',
      funcionario_id: '',
      observacoes: '',
    },
  })

  const servicoId = useWatch({ control, name: 'servico_id' })
  const servico = data?.servicos.find((s) => s.id === servicoId) ?? null

  function enviar(dados: DadosAgendamentoRapido) {
    setErroGeral(null)
    criar.mutate(dados, {
      onSuccess: (resposta) => {
        if (!resposta.ok) {
          setErroGeral(mensagemErroAgendamentoRapido(resposta.erro))
          return
        }
        toast.sucesso(
          'Agendamento rápido criado',
          'Cliente, veículo e serviço já ficaram salvos no banco.',
        )
        aoFechar()
      },
      onError: (e) => setErroGeral(mensagemDeErro(e)),
    })
  }

  if (isPending) {
    return (
      <Gaveta aberta aoFechar={aoFechar} titulo="Agendamento rápido">
        <FoamLoader rotulo="Carregando serviços e equipe" />
      </Gaveta>
    )
  }

  if (isError || !data) {
    return (
      <Gaveta aberta aoFechar={aoFechar} titulo="Agendamento rápido">
        <EstadoVazio
          erro
          semCartao
          titulo="Não foi possível carregar os serviços"
          texto={mensagemDeErro(error)}
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      </Gaveta>
    )
  }

  if (data.servicos.length === 0) {
    return (
      <Gaveta aberta aoFechar={aoFechar} titulo="Agendamento rápido">
        <EstadoVazio
          semCartao
          titulo="Cadastre um serviço primeiro"
          texto="O agendamento rápido usa o preço e a duração do serviço. Cadastre ou ative um serviço em Estoque → Serviços e preços."
          acao={
            <Link to="/estoque" className="ws-btn ws-btn--primary" onClick={aoFechar}>
              Abrir Estoque
            </Link>
          }
        />
      </Gaveta>
    )
  }

  return (
    <Gaveta
      aberta
      aoFechar={aoFechar}
      titulo="Agendamento rápido"
      topo={<span className="t-overline ws-muted">Cliente, veículo e serviço</span>}
      rodape={
        <>
          <Botao onClick={aoFechar}>Cancelar</Botao>
          <Botao
            type="submit"
            form={ID_FORM}
            variante="primario"
            carregando={criar.isPending}
          >
            Salvar agendamento
          </Botao>
        </>
      }
    >
      <form id={ID_FORM} className="app-form" onSubmit={handleSubmit(enviar)} noValidate>
        <CampoSelecao
          rotulo="Serviço"
          obrigatorio
          placeholder="Escolha o serviço"
          ajuda={
            servico
              ? `${formatarCentavos(servico.preco_centavos)} · ${formatarDuracao(servico.duracao_minutos)} · preço e duração copiados do serviço.`
              : 'O valor do agendamento vem do serviço escolhido.'
          }
          erro={errors.servico_id?.message}
          {...register('servico_id')}
        >
          {data.servicos.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome} · {formatarCentavos(s.preco_centavos)} · {formatarDuracao(s.duracao_minutos)}
            </option>
          ))}
        </CampoSelecao>

        <CampoTexto
          rotulo="Data e hora"
          type="datetime-local"
          obrigatorio
          erro={errors.inicio?.message}
          {...register('inicio')}
        />

        <CampoTexto
          rotulo="Nome do cliente"
          obrigatorio
          autoComplete="name"
          placeholder="Nome completo"
          erro={errors.nome?.message}
          {...register('nome')}
        />

        <Controller
          control={control}
          name="telefone"
          render={({ field }) => (
            <CampoTexto
              rotulo="WhatsApp / telefone"
              obrigatorio
              inputMode="tel"
              placeholder="(71) 99999-0000"
              erro={errors.telefone?.message}
              value={field.value}
              onChange={(e) => field.onChange(mascararTelefone(e.target.value))}
            />
          )}
        />

        <Controller
          control={control}
          name="placa"
          render={({ field }) => (
            <CampoPlaca
              rotulo="Placa do veículo"
              obrigatorio
              valor={field.value}
              aoMudar={field.onChange}
              erro={errors.placa?.message}
            />
          )}
        />

        <div className="app-form__grade">
          <CampoTexto
            rotulo="Modelo do veículo"
            obrigatorio
            placeholder="Ex.: Honda Civic"
            erro={errors.modelo?.message}
            {...register('modelo')}
          />
          <CampoTexto
            rotulo="Cor"
            placeholder="Ex.: prata"
            erro={errors.cor?.message}
            {...register('cor')}
          />
        </div>

        <CampoSelecao rotulo="Funcionário" erro={errors.funcionario_id?.message} {...register('funcionario_id')}>
          <option value="">Sem funcionário definido</option>
          {data.funcionarios.map((f) => (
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

        {erroGeral && (
          <p className="ws-help ws-help--error" role="alert">
            {erroGeral}
          </p>
        )}
      </form>
    </Gaveta>
  )
}
