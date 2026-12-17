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
      onSuccess: () =>
        navegar(
          params.get('redirect') ? destinoSeguro(params.get('redirect')) : '/visao-geral',
          { replace: true },
        ),
    }),
  )

  return (
    <form className="app-auth-form app-form" onSubmit={enviar} noValidate>
      <CampoTexto
        rotulo="E-mail"
        placeholder="voce@empresa.com"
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
      <div className="app-auth__lembrar">
        <Link to="/recuperar-senha">Esqueci minha senha</Link>
      </div>
      {entrar.isError && (
        <p className="ws-help ws-help--error" role="alert">
          {mensagemDeErro(entrar.error)}
        </p>
      )}
      <Botao
        type="submit"
        variante="primario"
        carregando={entrar.isPending}
        className="app-auth__cta"
      >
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
