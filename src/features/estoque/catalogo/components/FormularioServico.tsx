import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CampoAreaTexto, CampoSelecao, CampoTexto } from '@/shared/ui/Campo'
import {
  CATEGORIAS,
  ROTULO_DA_CATEGORIA,
  esquemaServico,
  type DadosServico,
  type EntradaServico,
} from '@/features/estoque/catalogo/domain/servico'
import { Interruptor } from '@/shared/ui/Interruptor'

interface FormularioServicoProps {
  id: string
  valoresIniciais: EntradaServico
  aoEnviar: (dados: DadosServico) => void
}

/** Só o formulário; o botão de envio fica no rodapé da gaveta (`form={id}`). */
export function FormularioServico({ id, valoresIniciais, aoEnviar }: FormularioServicoProps) {
  const { register, control, handleSubmit, formState } = useForm<
    EntradaServico,
    unknown,
    DadosServico
  >({
    resolver: zodResolver(esquemaServico),
    values: valoresIniciais,
  })
  const { errors } = formState

  return (
    <form id={id} className="app-form" onSubmit={handleSubmit(aoEnviar)} noValidate>
      <CampoTexto
        rotulo="Nome"
        obrigatorio
        autoComplete="off"
        placeholder="Ex.: Lavagem completa"
        erro={errors.nome?.message}
        {...register('nome')}
      />
      <CampoAreaTexto
        rotulo="Descrição"
        placeholder="Ex.: Lavagem externa, aspiração interna e pretinho nos pneus"
        erro={errors.descricao?.message}
        {...register('descricao')}
      />
      <div className="app-form__grade">
        <CampoSelecao
          rotulo="Categoria"
          obrigatorio
          placeholder="Selecione a categoria"
          erro={errors.categoria?.message}
          {...register('categoria')}
        >
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {ROTULO_DA_CATEGORIA[c]}
            </option>
          ))}
        </CampoSelecao>
        <CampoTexto
          rotulo="Preço (R$)"
          obrigatorio
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          erro={errors.preco?.message}
          {...register('preco')}
        />
        <CampoTexto
          rotulo="Duração (min)"
          obrigatorio
          type="number"
          inputMode="numeric"
          min={5}
          max={1440}
          placeholder="Ex.: 50"
          erro={errors.duracao?.message}
          {...register('duracao')}
        />
      </div>
      <Controller
        control={control}
        name="ativo"
        render={({ field }) => (
          <Interruptor
            rotulo="Serviço ativo"
            ajuda="Serviços inativos não aparecem para novos agendamentos."
            ativo={field.value}
            aoMudar={field.onChange}
          />
        )}
      />
    </form>
  )
}
