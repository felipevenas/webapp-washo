import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CampoSelecao, CampoTexto } from '@/shared/ui/Campo'
import {
  ROTULO_DA_UNIDADE,
  UNIDADES,
  esquemaProduto,
  type DadosProduto,
  type EntradaProduto,
} from '@/features/estoque/catalogo/domain/produto'

interface FormularioProdutoProps {
  id: string
  valoresIniciais: EntradaProduto
  aoEnviar: (dados: DadosProduto) => void
  /** Mostra o saldo inicial apenas na criação (a edição do saldo é por movimentos). */
  novo?: boolean
}

/** Só o formulário; o botão de envio fica no rodapé da gaveta (`form={id}`). */
export function FormularioProduto({ id, valoresIniciais, aoEnviar, novo }: FormularioProdutoProps) {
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
      <div className="app-form__grade">
        {novo && (
          <CampoTexto
            rotulo="Estoque inicial"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            ajuda="Saldo disponível já no cadastro. Depois use os movimentos de estoque."
            erro={errors.estoque_inicial?.message}
            {...register('estoque_inicial')}
          />
        )}
        <CampoTexto
          rotulo="Estoque mínimo"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          ajuda="Com saldo igual ou abaixo do mínimo, o produto fica em estoque baixo."
          erro={errors.estoque_minimo?.message}
          {...register('estoque_minimo')}
        />
      </div>
    </form>
  )
}
