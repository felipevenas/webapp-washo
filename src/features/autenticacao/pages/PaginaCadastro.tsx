import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { CampoTexto } from '@/shared/ui/Campo'
import { Icone } from '@/shared/ui/Icone'
import { Botao } from '@/shared/ui/Botao'
import { mensagemDeErro } from '@/shared/api/erros'
import { esquemaCadastro, type DadosCadastro } from '@/features/autenticacao/domain/credenciais'
import { useCadastrar } from '@/features/autenticacao/hooks/useAutenticacao'

export default function PaginaCadastro() {
  const navegar = useNavigate()
  const cadastrar = useCadastrar()
  const [confirmarEmail, setConfirmarEmail] = useState(false)
  const { register, handleSubmit, formState } = useForm<DadosCadastro>({
    resolver: zodResolver(esquemaCadastro),
  })
  const { errors } = formState

  const enviar = handleSubmit((dados) =>
    cadastrar.mutate(dados, {
      onSuccess: (logado) =>
        logado ? navegar('/criar-lava-jato', { replace: true }) : setConfirmarEmail(true),
    }),
  )

  if (confirmarEmail) {
    return (
      <div className="app-form">
        <h1 className="t-title app-sem-margem">Confirme seu e-mail</h1>
        <p className="ws-muted app-sem-margem">
          Enviamos um link de confirmação. Depois de confirmar, você cadastra o seu lava-jato.
        </p>
        <Link to="/entrar">Voltar para o login</Link>
      </div>
    )
  }

  return (
    <form className="app-form" onSubmit={enviar} noValidate>
      <div>
        <h1 className="t-title app-sem-margem">Criar conta</h1>
        <p className="ws-muted app-sem-margem">Comece a organizar o pátio em poucos minutos.</p>
      </div>
      <CampoTexto
        rotulo="Seu nome"
        placeholder="Ex.: Mariana Couto"
        autoComplete="name"
        obrigatorio
        erro={errors.nome?.message}
        {...register('nome')}
      />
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
        placeholder="Mínimo de 8 caracteres"
        type="password"
        autoComplete="new-password"
        obrigatorio
        erro={errors.senha?.message}
        {...register('senha')}
      />
      <CampoTexto
        rotulo="Confirme a senha"
        placeholder="Repita a senha"
        type="password"
        autoComplete="new-password"
        obrigatorio
        erro={errors.confirmacao?.message}
        {...register('confirmacao')}
      />
      {cadastrar.isError && (
        <p className="ws-help ws-help--error" role="alert">
          {mensagemDeErro(cadastrar.error)}
        </p>
      )}
      <Botao type="submit" variante="primario" carregando={cadastrar.isPending}>
        Criar conta
      </Botao>
      <p className="app-auth__alternar">
        Já tem conta?
        <Link to="/entrar">
          Entrar
          <Icone nome="setaDireita" />
        </Link>
      </p>
    </form>
  )
}
