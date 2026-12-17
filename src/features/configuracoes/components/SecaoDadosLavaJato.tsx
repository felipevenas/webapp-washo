import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import { montarUrlPublica } from '@/shared/utils/appUrl'
import type { LavaJatoRow } from '@/shared/api/database.types'
import {
  esquemaDadosLavaJato,
  lavaJatoParaFormulario,
  linkPublicoDeAgendamento,
  type DadosLavaJato,
  type EntradaLavaJato,
} from '@/features/configuracoes/domain/configuracao'
import {
  useLavaJatoConfig,
  useSalvarLavaJato,
} from '@/features/configuracoes/hooks/useConfiguracoes'

const ID_FORM = 'form-dados-lava-jato'

function FormularioDados({ inicial }: { inicial: LavaJatoRow }) {
  const salvar = useSalvarLavaJato()
  const toast = useToast()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EntradaLavaJato, unknown, DadosLavaJato>({
    resolver: zodResolver(esquemaDadosLavaJato),
    defaultValues: lavaJatoParaFormulario(inicial),
  })
  const slug = useWatch({ control, name: 'slug' })
  const link = montarUrlPublica(linkPublicoDeAgendamento(slug || inicial.slug))

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(link)
      toast.sucesso('Link copiado', 'Envie para os clientes agendarem pelo portal.')
    } catch {
      toast.erro('Não foi possível copiar', 'Selecione o endereço e copie manualmente.')
    }
  }

  function enviar(dados: DadosLavaJato) {
    salvar.mutate(dados, {
      onSuccess: () => toast.sucesso('Dados do lava-jato atualizados'),
      onError: (e) => toast.erro('Não foi possível salvar', mensagemDeErro(e)),
    })
  }

  return (
    <form id={ID_FORM} className="app-form" onSubmit={handleSubmit(enviar)} noValidate>
      <div className="app-form__grade">
        <CampoTexto
          rotulo="Nome do lava-jato"
          obrigatorio
          erro={errors.nome?.message}
          {...register('nome')}
        />
        <CampoTexto
          rotulo="Telefone"
          inputMode="tel"
          placeholder="(81) 99999-0000"
          erro={errors.telefone?.message}
          {...register('telefone')}
        />
        <CampoTexto
          rotulo="Cidade"
          erro={errors.cidade?.message}
          {...register('cidade')}
        />
      </div>

      <div className="app-form__grade">
        <CampoTexto
          rotulo="Endereço público (slug)"
          obrigatorio
          autoCapitalize="none"
          spellCheck={false}
          ajuda="Use letras minúsculas, números e hífen."
          erro={errors.slug?.message}
          {...register('slug')}
        />
        <CampoTexto
          rotulo="Intervalo da agenda (min)"
          type="number"
          min={15}
          max={240}
          step={15}
          obrigatorio
          ajuda="Entre 15 e 240 minutos."
          erro={errors.intervalo_agenda_minutos?.message}
          {...register('intervalo_agenda_minutos')}
        />
      </div>

      <section className="app-secao-config" aria-labelledby="titulo-link-publico">
        <h2 id="titulo-link-publico" className="t-subtitle app-sem-margem">
          Link público de agendamento
        </h2>
        <p className="ws-muted app-sem-margem">
          Quem abrir este endereço escolhe o serviço, o horário e informa os dados mínimos para
          deixar o carro na fila.
        </p>
        <div className="app-campo-link">
          <code className="ws-input app-campo-link__texto">{link}</code>
          <Botao icone="copiar" onClick={() => void copiarLink()}>
            Copiar link
          </Botao>
        </div>
      </section>

      <div className="app-form__acoes">
        <Botao type="submit" variante="primario" carregando={salvar.isPending}>
          Salvar dados
        </Botao>
      </div>
    </form>
  )
}

export function SecaoDadosLavaJato() {
  const { data, isPending, isError, error, refetch } = useLavaJatoConfig()

  if (isPending) return <EsqueletoDeLista rotulo="Carregando dados do lava-jato" linhas={4} />
  if (isError || !data) {
    return (
      <EstadoVazio
        erro
        titulo="Não foi possível carregar os dados"
        texto={mensagemDeErro(error)}
        acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
      />
    )
  }
  return <FormularioDados key={data.id} inicial={data} />
}
