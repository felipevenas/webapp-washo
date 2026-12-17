import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CampoSelecao, CampoTexto } from '@/shared/ui/Campo'
import {
  ROTULO_DA_UNIDADE,
  UNIDADES,
  esquemaProduto,
  type DadosProduto,
  type EntradaProduto,
} from '@/features/servicos/domain/produto'

interface FormularioProdutoProps {
  id: string
  valoresIniciais: EntradaProduto
  aoEnviar: (dados: DadosProduto) => void
}

/** Só o formulário; o botão de envio fica no rodapé da gaveta (`form={id}`). */
export function FormularioProduto({ id, valoresIniciais, aoEnviar }: FormularioProdutoProps) {
  const { register, handleSubmit, formState } = useForm<EntradaProduto, unknown, DadosProduto>({
    resolver: zodResolver(esquemaProduto),
    values: valoresIniciais,
  })
  const { errors } = formState

  return (
    <form id={id} className="app-form" onSubmit={handleSubmit(aoEnviar)} noValidate>
      <CampoTexto
        rotulo="Nome"
        obrigatorio
        autoComplete="off"
        placeholder="Ex.: Cera líquida"
        erro={errors.nome?.message}
        {...register('nome')}
      />
      <div className="app-form__grade">
        <CampoSelecao
          rotulo="Unidade"
          obrigatorio
          placeholder="Selecione a unidade"
          erro={errors.unidade?.message}
          {...register('unidade')}
        >
          {UNIDADES.map((u) => (
            <option key={u} value={u}>
              {ROTULO_DA_UNIDADE[u]}
            </option>
          ))}
        </CampoSelecao>
        <CampoTexto
          rotulo="Custo por unidade (R$)"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          ajuda="Opcional. Ajuda a calcular o custo de cada serviço."
          erro={errors.custo?.message}
          {...register('custo')}
        />
      </div>
    </form>
  )
}
