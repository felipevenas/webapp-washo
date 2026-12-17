import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { CampoTexto } from '@/shared/ui/Campo'
import { Icone } from '@/shared/ui/Icone'
import { Botao } from '@/shared/ui/Botao'
import { mensagemDeErro } from '@/shared/api/erros'
import { mascararTelefone } from '@/shared/utils/telefone'
import { esquemaCadastro, type DadosCadastro } from '@/features/autenticacao/domain/credenciais'
import { useCadastrar } from '@/features/autenticacao/hooks/useAutenticacao'

export default function PaginaCadastro() {
  const navegar = useNavigate()
  const cadastrar = useCadastrar()
  const [confirmarEmail, setConfirmarEmail] = useState(false)
  const { register, control, handleSubmit, formState } = useForm<DadosCadastro>({
    resolver: zodResolver(esquemaCadastro),
    defaultValues: {
      lavaJatoNome: '',
      nome: '',
      telefone: '',
      email: '',
      senha: '',
      aceite: false,
    },
  })
  const { errors } = formState

  const enviar = handleSubmit((dados) =>
    cadastrar.mutate(dados, {
      onSuccess: (resultado) => {
        if (resultado.entrou) navegar('/visao-geral', { replace: true })
        else setConfirmarEmail(true)
      },
    }),
  )

  if (confirmarEmail) {
    return (
      <div className="app-form">
        <h1 className="t-title app-sem-margem">Confirme seu e-mail</h1>
        <p className="ws-muted app-sem-margem">
          Enviamos um link de confirmação. Depois de confirmar, entre para continuar o cadastro do seu
          lava-jato.
        </p>
        <Link to="/entrar" className="app-auth__link">
          Voltar para o login
        </Link>
      </div>
    )
  }

  return (
    <form className="app-auth-form app-form" onSubmit={enviar} noValidate>
      <CampoTexto
        rotulo="Nome do lava-jato"
        placeholder="Ex.: Lava-jato Barra"
        autoComplete="organization"
        obrigatorio
        erro={errors.lavaJatoNome?.message}
        {...register('lavaJatoNome')}
      />
      <CampoTexto
        rotulo="Seu nome"
        placeholder="Nome completo"
        autoComplete="name"
        obrigatorio
        erro={errors.nome?.message}
        {...register('nome')}
      />
      <Controller
        control={control}
        name="telefone"
        render={({ field }) => (
          <CampoTexto
            rotulo="WhatsApp"
            placeholder="(71) 99999-0000"
            inputMode="tel"
            autoComplete="tel"
            obrigatorio
            erro={errors.telefone?.message}
            value={field.value}
            onChange={(e) => field.onChange(mascararTelefone(e.target.value))}
          />
        )}
      />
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
        placeholder="Mínimo de 8 caracteres"
        type="password"
        autoComplete="new-password"
        obrigatorio
        erro={errors.senha?.message}
        {...register('senha')}
      />

      <label className="app-auth__aceite">
        <input type="checkbox" {...register('aceite')} />
        <span>
          Aceito os{' '}
          <a
            href="https://github.com/felipevenas/webapp-washo#readme"
            target="_blank"
            rel="noreferrer"
          >
            termos
          </a>{' '}
          e a{' '}
          <a
            href="https://github.com/felipevenas/webapp-washo/blob/main/PRIVACY.md"
            target="_blank"
            rel="noreferrer"
          >
            política de privacidade
          </a>
          .
        </span>
      </label>
      {errors.aceite && (
        <p className="ws-help ws-help--error" role="alert">
          {errors.aceite.message}
        </p>
      )}

      {cadastrar.isError && (
        <p className="ws-help ws-help--error" role="alert">
          {mensagemDeErro(cadastrar.error)}
        </p>
      )}

      <Botao
        type="submit"
        variante="primario"
        carregando={cadastrar.isPending}
        className="app-auth__cta"
      >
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
