import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useParams } from 'react-router-dom'
import { Botao } from '@/shared/ui/Botao'
import { CampoPlaca } from '@/shared/ui/CampoPlaca'
import { CampoTexto } from '@/shared/ui/Campo'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { FoamLoader } from '@/shared/ui/Carregando'
import { Logo } from '@/shared/ui/Logo'
import { mensagemDeErro } from '@/shared/api/erros'
import { formatarCentavos } from '@/shared/utils/moeda'
import { formatarDiaMes, formatarDuracao, formatarHora } from '@/shared/utils/datas'
import { mascararTelefone } from '@/shared/utils/telefone'
import { cn } from '@/shared/utils/cn'
import {
  esquemaDadosClientePortal,
  mensagemErroPortal,
  type DadosClientePortal,
  type EntradaClientePortal,
  type RespostaAgendamentoPortal,
  type ServicoPortal,
} from '@/features/portal/domain/portal'
import {
  useAgendarPortal,
  useHorariosPortal,
  usePortalLavaJato,
} from '@/features/portal/hooks/usePortal'
import '@/features/portal/components/portal.css'

function hojeIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function SeletorDeServico({
  servicos,
  selecionado,
  aoMudar,
}: {
  servicos: ServicoPortal[]
  selecionado: string
  aoMudar: (id: string) => void
}) {
  const indiceAtual = Math.max(
    0,
    servicos.findIndex((s) => s.id === selecionado),
  )
  const atual = servicos[indiceAtual] ?? servicos[0]
  if (!atual) return null

  function mover(passo: number) {
    const proximo = servicos[(indiceAtual + passo + servicos.length) % servicos.length]
    if (proximo) aoMudar(proximo.id)
  }

  return (
    <div className="app-portal__servico" role="group" aria-label="Escolha do serviço">
      {servicos.length > 1 ? (
        <Botao
          apenasIcone
          variante="secundario"
          icone="setaEsquerda"
          aria-label="Serviço anterior"
          onClick={() => mover(-1)}
        />
      ) : (
        <span />
      )}
      <div className="app-portal__servico-atual" aria-live="polite">
        <span className="t-overline ws-muted">
          Serviço {indiceAtual + 1} de {servicos.length}
        </span>
        <strong className="t-body-strong">{atual.nome}</strong>
      </div>
      {servicos.length > 1 ? (
        <Botao
          apenasIcone
          variante="secundario"
          icone="setaDireita"
          aria-label="Próximo serviço"
          onClick={() => mover(1)}
        />
      ) : (
        <span />
      )}
    </div>
  )
}

export default function PaginaPortalAgendamento() {
  const { slug = '' } = useParams()
  const portal = usePortalLavaJato(slug)
  const [servicoId, setServicoId] = useState('')
  const [data, setData] = useState(() => hojeIso())
  const [hora, setHora] = useState('')
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const [resultado, setResultado] = useState<Extract<RespostaAgendamentoPortal, { ok: true }> | null>(
    null,
  )
  const agendar = useAgendarPortal()

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EntradaClientePortal, unknown, DadosClientePortal>({
    resolver: zodResolver(esquemaDadosClientePortal),
    defaultValues: { nome: '', telefone: '', placa: '', modelo: '' },
  })

  const servicos =
    portal.data?.disponivel === true &&
    Array.isArray(portal.data.servicos)
      ? portal.data.servicos
      : []
  const servicoSelecionado = servicoId || servicos[0]?.id || ''
  const servico = servicos.find((s) => s.id === servicoSelecionado) ?? null
  const horarios = useHorariosPortal(slug, servicoSelecionado, data)

  function mudarData(valor: string) {
    setData(valor)
    setHora('')
  }

  function enviar(dados: DadosClientePortal) {
    setErroGeral(null)
    if (!servicoSelecionado || !data || !hora) {
      setErroGeral('Escolha o serviço, a data e um horário livre.')
      return
    }
    agendar.mutate(
      { slug, servicoId: servicoSelecionado, data, hora, dados },
      {
        onSuccess: (resposta) => {
          if (!resposta.ok) {
            setErroGeral(mensagemErroPortal(resposta.erro))
            setHora('')
            void horarios.refetch()
            return
          }
          setResultado(resposta)
        },
        onError: (e) => setErroGeral(mensagemDeErro(e)),
      },
    )
  }

  if (portal.isPending) {
    return (
      <main className="app-portal app-portal--centro">
        <FoamLoader grande rotulo="Carregando agendamento" />
      </main>
    )
  }

  if (portal.isError || !portal.data || !portal.data.disponivel || resultado) {
    return (
      <main className="app-portal app-portal--centro">
        <meta name="referrer" content="no-referrer" />
        <meta name="robots" content="noindex, nofollow" />
        <div className="app-portal__sucesso ws-card">
          <Logo />
          {resultado ? (
            <>
              <h1 className="t-title app-sem-margem">Solicitação enviada</h1>
              <p className="ws-muted app-sem-margem">
                Pedimos seu horário para{' '}
                <strong className="t-body-strong">
                  {formatarDiaMes(new Date(resultado.inicio))} às{' '}
                  {formatarHora(new Date(resultado.inicio))}
                </strong>
                . O lava-jato vai analisar e confirmar pelo WhatsApp; quando aceito, você recebe o
                link para acompanhar a lavagem.
              </p>
              <Botao
                variante="primario"
                onClick={() => {
                  setResultado(null)
                  setHora('')
                  void horarios.refetch()
                }}
              >
                Fazer outro agendamento
              </Botao>
              <p className="t-caption ws-muted app-sem-margem">
                Fique de olho no WhatsApp informado no pedido.
              </p>
            </>
          ) : (
            <EstadoVazio
              erro
              titulo="Link de agendamento indisponível"
              texto="Confira o endereço com o lava-jato ou peça um novo link."
            />
          )}
        </div>
      </main>
    )
  }

  if (servicos.length === 0) {
    return (
      <main className="app-portal app-portal--centro">
        <div className="app-portal__sucesso ws-card">
          <Logo />
          <EstadoVazio
            titulo="Nenhum serviço disponível"
            texto="O lava-jato ainda não abriu serviços para agendamento online."
          />
        </div>
      </main>
    )
  }

  return (
    <main className="app-portal">
      <meta name="referrer" content="no-referrer" />
      <meta name="robots" content="noindex, nofollow" />
      <header className="app-portal__topo">
        <Logo />
        <span className="t-caption ws-muted">{portal.data.nome}</span>
      </header>

      <div className="app-portal__cartao ws-card">
        <h1 className="t-title app-sem-margem">Agendar lavagem</h1>
        <p className="ws-muted app-sem-margem">
          Escolha o serviço, o dia e um horário livre. Depois é só informar o veículo.
        </p>

        <section className="app-portal__secao" aria-labelledby="portal-servico">
          <h2 id="portal-servico" className="t-subtitle app-sem-margem">
            1. Serviço
          </h2>
          <SeletorDeServico
            servicos={servicos}
            selecionado={servicoSelecionado}
            aoMudar={(id) => {
              setServicoId(id)
              setHora('')
            }}
          />
          {servico && (
            <p className="t-caption ws-muted app-sem-margem">
              {formatarCentavos(servico.preco_centavos)} · {formatarDuracao(servico.duracao_minutos)}
            </p>
          )}
        </section>

        <section className="app-portal__secao" aria-labelledby="portal-data">
          <h2 id="portal-data" className="t-subtitle app-sem-margem">
            2. Dia e horário
          </h2>
          <CampoTexto
            rotulo="Data"
            type="date"
            min={hojeIso()}
            value={data}
            onChange={(e) => mudarData(e.target.value)}
          />
          {horarios.isPending ? (
            <FoamLoader rotulo="Carregando horários" />
          ) : horarios.isError ? (
            <div className="app-portal__erro" role="alert">
              <p className="ws-help ws-help--error app-sem-margem">
                Não foi possível carregar os horários.
              </p>
              <Botao pequeno onClick={() => void horarios.refetch()}>
                Tentar de novo
              </Botao>
            </div>
          ) : horarios.data && horarios.data.disponivel && horarios.data.horarios.length > 0 ? (
            <div
              className="app-portal__horarios"
              role="group"
              aria-label="Horários livres"
            >
              {horarios.data.horarios.map((h) => (
                <button
                  key={h}
                  type="button"
                  className={cn('app-portal__horario', h === hora && 'is-selecionado')}
                  aria-pressed={h === hora}
                  onClick={() => {
                    setHora(h)
                    setErroGeral(null)
                  }}
                >
                  {h}
                </button>
              ))}
            </div>
          ) : (
            <p className="ws-help app-sem-margem" role="status">
              Nenhum horário livre neste dia. Escolha outra data.
            </p>
          )}
        </section>

        <form
          className="app-portal__secao app-form"
          onSubmit={handleSubmit(enviar)}
          noValidate
        >
          <h2 className="t-subtitle app-sem-margem">3. Seus dados</h2>
          <CampoTexto
            rotulo="Seu nome"
            obrigatorio
            autoComplete="name"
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
                placeholder="(81) 99999-0000"
                value={field.value}
                erro={errors.telefone?.message}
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
          <CampoTexto
            rotulo="Modelo do veículo"
            obrigatorio
            placeholder="Ex.: Honda Civic"
            erro={errors.modelo?.message}
            {...register('modelo')}
          />

          {erroGeral && (
            <p className="ws-help ws-help--error" role="alert">
              {erroGeral}
            </p>
          )}
          <Botao
            variante="primario"
            type="submit"
            carregando={agendar.isPending}
            disabled={!hora || agendar.isPending}
          >
            Confirmar agendamento
          </Botao>
        </form>
      </div>
    </main>
  )
}
