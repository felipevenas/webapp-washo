import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { CampoTexto } from '@/shared/ui/Campo'
import { Botao } from '@/shared/ui/Botao'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  esquemaRecuperarSenha,
  type DadosRecuperarSenha,
} from '@/features/autenticacao/domain/credenciais'
import { useSolicitarRecuperacaoSenha } from '@/features/autenticacao/hooks/useAutenticacao'

export default function PaginaRecuperarSenha() {
  const solicitar = useSolicitarRecuperacaoSenha()
  const [enviado, setEnviado] = useState(false)
  const { register, handleSubmit, formState } = useForm<DadosRecuperarSenha>({
    resolver: zodResolver(esquemaRecuperarSenha),
    defaultValues: { email: '' },
  })
  const { errors } = formState

  const enviar = handleSubmit((dados) =>
    solicitar.mutate(dados.email, { onSuccess: () => setEnviado(true) }),
  )

  if (enviado) {
    return (
      <div className="app-auth-form app-form">
        <p className="ws-help" role="status">
          Se existir uma conta com esse e-mail, enviamos um link para você criar uma nova senha.
          Confira também a caixa de spam.
        </p>
        <Link to="/entrar" className="app-auth__link">
          Voltar para o login
        </Link>
      </div>
    )
  }

  return (
    <form className="app-auth-form app-form" onSubmit={enviar} noValidate>
      <p className="ws-muted app-sem-margem t-caption">
        Informe o e-mail da conta e enviaremos um link para redefinir a senha.
      </p>
      <CampoTexto
        rotulo="E-mail"
        placeholder="voce@empresa.com"
        type="email"
        autoComplete="email"
        obrigatorio
        erro={errors.email?.message}
        {...register('email')}
      />
      {solicitar.isError && (
        <p className="ws-help ws-help--error" role="alert">
          {mensagemDeErro(solicitar.error)}
        </p>
      )}
      <Botao
        type="submit"
        variante="primario"
        carregando={solicitar.isPending}
        className="app-auth__cta"
      >
        Enviar link
      </Botao>
      <p className="app-auth__alternar">
        Lembrou a senha?
        <Link to="/entrar">Entrar</Link>
      </p>
    </form>
  )
}
