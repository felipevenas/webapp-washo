import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CampoTexto } from '@/shared/ui/Campo'
import { mascararTelefone } from '@/shared/utils/telefone'
import {
  esquemaFuncionario,
  type DadosFuncionario,
} from '@/features/funcionarios/domain/funcionario'
import { Interruptor } from '@/shared/ui/Interruptor'

interface FormularioFuncionarioProps {
  id: string
  valoresIniciais: DadosFuncionario
  aoEnviar: (dados: DadosFuncionario) => void
}

/** Só o formulário; o botão de envio fica no rodapé da gaveta (`form={id}`). */
export function FormularioFuncionario({
  id,
  valoresIniciais,
  aoEnviar,
}: FormularioFuncionarioProps) {
  const { register, control, handleSubmit, formState } = useForm<DadosFuncionario>({
    resolver: zodResolver(esquemaFuncionario),
    values: valoresIniciais,
  })
  const { errors } = formState

  return (
    <form id={id} className="app-form" onSubmit={handleSubmit(aoEnviar)} noValidate>
      <CampoTexto
        rotulo="Nome"
        obrigatorio
        autoComplete="off"
        placeholder="Ex.: Carlos Andrade"
        erro={errors.nome?.message}
        {...register('nome')}
      />
      <div className="app-form__grade">
        <CampoTexto
          rotulo="Cargo"
          placeholder="Ex.: Lavador"
          erro={errors.cargo?.message}
          {...register('cargo')}
        />
        <Controller
          control={control}
          name="telefone"
          render={({ field }) => (
            <CampoTexto
              rotulo="Telefone"
              inputMode="tel"
              placeholder="(71) 99999-0000"
              erro={errors.telefone?.message}
              {...field}
              onChange={(e) => field.onChange(mascararTelefone(e.target.value))}
            />
          )}
        />
      </div>
      <Controller
        control={control}
        name="ativo"
        render={({ field }) => (
          <Interruptor
            rotulo="Funcionário ativo"
            ajuda="Inativos ficam no histórico, mas não aparecem para novos agendamentos."
            ativo={field.value}
            aoMudar={field.onChange}
          />
        )}
      />
    </form>
  )
}
