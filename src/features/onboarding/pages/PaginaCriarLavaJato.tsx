import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { CampoTexto } from '@/shared/ui/Campo'
import { Botao } from '@/shared/ui/Botao'
import { mensagemDeErro } from '@/shared/api/erros'
import { mascararTelefone } from '@/shared/utils/telefone'
import { useSessao } from '@/shared/contexts/SessaoContext'
import { esquemaLavaJato, type DadosLavaJato } from '@/features/onboarding/domain/lavaJato'
import { useCriarLavaJato } from '@/features/onboarding/hooks/useCriarLavaJato'

export default function PaginaCriarLavaJato() {
  const navegar = useNavigate()
  const criar = useCriarLavaJato()
  const { usuario } = useSessao()
  const meta = usuario?.user_metadata as
    | { lava_jato_nome?: string; telefone?: string }
    | undefined
  const { register, control, handleSubmit, formState } = useForm<DadosLavaJato>({
    resolver: zodResolver(esquemaLavaJato),
    defaultValues: {
      nome: meta?.lava_jato_nome ?? '',
      telefone: meta?.telefone ?? '',
      cidade: '',
    },
  })
  const { errors } = formState

  const enviar = handleSubmit((dados) =>
    criar.mutate(dados, { onSuccess: () => navegar('/', { replace: true }) }),
  )

  return (
    <form className="app-form" onSubmit={enviar} noValidate>
      <div>
        <h1 className="t-title app-sem-margem">Seu lava-jato</h1>
        <p className="ws-muted app-sem-margem">
          Esses dados aparecem para o cliente no link de acompanhamento.
        </p>
      </div>
      <CampoTexto
        rotulo="Nome do lava-jato"
        placeholder="Ex.: Lava-Jato Bom Banho"
        obrigatorio
        erro={errors.nome?.message}
        {...register('nome')}
      />
      <Controller
        control={control}
        name="telefone"
        render={({ field }) => (
          <CampoTexto
            rotulo="Telefone (WhatsApp)"
            placeholder="(71) 99999-0000"
            inputMode="tel"
            autoComplete="tel"
            erro={errors.telefone?.message}
            {...field}
            onChange={(e) => field.onChange(mascararTelefone(e.target.value))}
          />
        )}
      />
      <CampoTexto
        rotulo="Cidade"
        placeholder="Ex.: Salvador"
        autoComplete="address-level2"
        erro={errors.cidade?.message}
        {...register('cidade')}
      />
      {criar.isError && (
        <p className="ws-help ws-help--error" role="alert">
          {mensagemDeErro(criar.error)}
        </p>
      )}
      <Botao type="submit" variante="primario" carregando={criar.isPending}>
        Começar a usar
      </Botao>
    </form>
  )
}
