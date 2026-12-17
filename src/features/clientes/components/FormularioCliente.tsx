import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CampoAreaTexto, CampoTexto } from '@/shared/ui/Campo'
import { mascararTelefone } from '@/shared/utils/telefone'
import { esquemaCliente, type DadosCliente } from '@/features/clientes/domain/cliente'

interface FormularioClienteProps {
  id: string
  valoresIniciais: DadosCliente
  aoEnviar: (dados: DadosCliente) => void
}

/** Só o formulário; o botão de envio fica no rodapé da gaveta (`form={id}`). */
export function FormularioCliente({ id, valoresIniciais, aoEnviar }: FormularioClienteProps) {
  const { register, control, handleSubmit, formState } = useForm<DadosCliente>({
    resolver: zodResolver(esquemaCliente),
    values: valoresIniciais,
  })
  const { errors } = formState

  return (
    <form id={id} className="app-form" onSubmit={handleSubmit(aoEnviar)} noValidate>
      <CampoTexto
        rotulo="Nome"
        obrigatorio
        autoComplete="off"
        placeholder="Ex.: Mariana Couto"
        erro={errors.nome?.message}
        {...register('nome')}
      />
      <div className="app-form__grade">
        <Controller
          control={control}
          name="telefone"
          render={({ field }) => (
            <CampoTexto
              rotulo="Telefone (WhatsApp)"
              inputMode="tel"
              placeholder="(71) 99999-0000"
              erro={errors.telefone?.message}
              {...field}
              onChange={(e) => field.onChange(mascararTelefone(e.target.value))}
            />
          )}
        />
        <CampoTexto
          rotulo="E-mail"
          type="email"
          placeholder="nome@email.com"
          erro={errors.email?.message}
          {...register('email')}
        />
      </div>
      <CampoAreaTexto
        rotulo="Observações"
        placeholder="Algo que a equipe precise saber"
        erro={errors.observacoes?.message}
        {...register('observacoes')}
      />
    </form>
  )
}
