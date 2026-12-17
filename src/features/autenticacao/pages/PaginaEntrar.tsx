import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CampoTexto } from '@/shared/ui/Campo'
import { Icone } from '@/shared/ui/Icone'
import { Botao } from '@/shared/ui/Botao'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  destinoSeguro,
  esquemaEntrar,
  type DadosEntrar,
} from '@/features/autenticacao/domain/credenciais'
import { useEntrar } from '@/features/autenticacao/hooks/useAutenticacao'

export default function PaginaEntrar() {
  const navegar = useNavigate()
  const [params] = useSearchParams()
  const entrar = useEntrar()
  const { register, handleSubmit, formState } = useForm<DadosEntrar>({
    resolver: zodResolver(esquemaEntrar),
  })
  const { errors } = formState

  const enviar = handleSubmit((dados) =>
    entrar.mutate(dados, {
      onSuccess: () => navegar(destinoSeguro(params.get('redirect')), { replace: true }),
    }),
  )

  return (
    <form className="app-form" onSubmit={enviar} noValidate>
      <div>
        <h1 className="t-title app-sem-margem">Bem-vindo de volta</h1>
        <p className="ws-muted app-sem-margem">
          Entre para ver a agenda e o pátio do seu lava-jato.
        </p>
      </div>
      <CampoTexto
        rotulo="E-mail"
        placeholder="nome@email.com"
        type="email"
        autoComplete="email"
        obrigatorio
        erro={errors.email?.message}
        {...register('email')}
      />
      <CampoTexto
        rotulo="Senha"
        placeholder="Sua senha"
        type="password"
        autoComplete="current-password"
        obrigatorio
        erro={errors.senha?.message}
        {...register('senha')}
      />
      {entrar.isError && (
        <p className="ws-help ws-help--error" role="alert">
          {mensagemDeErro(entrar.error)}
        </p>
      )}
      <Botao type="submit" variante="primario" carregando={entrar.isPending}>
        Entrar
      </Botao>
      <p className="app-auth__alternar">
        Ainda não tem conta?
        <Link to="/cadastrar">
          Criar conta
          <Icone nome="setaDireita" />
        </Link>
      </p>
    </form>
  )
}
