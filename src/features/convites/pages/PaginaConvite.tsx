import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CampoTexto } from '@/shared/ui/Campo'
import { Botao } from '@/shared/ui/Botao'
import { Icone } from '@/shared/ui/Icone'
import { FoamLoader } from '@/shared/ui/Carregando'
import { useSessao } from '@/shared/contexts/SessaoContext'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  esquemaCadastroConvite,
  type DadosCadastroConvite,
} from '@/features/autenticacao/domain/credenciais'
import { useCadastrarConvite, useSair } from '@/features/autenticacao/hooks/useAutenticacao'
import { useAceitarConvite, useConvite } from '@/features/convites/hooks/useConvite'

function Cabecalho({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="app-convite__cabecalho">
      <span className="app-convite__icone" aria-hidden="true">
        <Icone nome="convidar" />
      </span>
      <h1 className="t-title app-sem-margem">{titulo}</h1>
      <p className="ws-muted app-sem-margem">{texto}</p>
    </div>
  )
}

/** Convite da equipe: o funcionário cria a conta (ou entra) e passa a ver a agenda. */
export default function PaginaConvite() {
  const { token = '' } = useParams()
  const navegar = useNavigate()
  const { carregando, sessao, lavaJato } = useSessao()
  const convite = useConvite(token)
  const aceitar = useAceitarConvite(token)
  const cadastrar = useCadastrarConvite()
  const sair = useSair()
  const [confirmarEmail, setConfirmarEmail] = useState(false)
  const caminho = `/convite/${encodeURIComponent(token)}`

  const { register, handleSubmit, formState } = useForm<DadosCadastroConvite>({
    resolver: zodResolver(esquemaCadastroConvite),
    values:
      convite.data?.valido === true
        ? { nome: convite.data.funcionarioNome, email: '', senha: '', confirmacao: '' }
        : undefined,
    resetOptions: { keepDirtyValues: true },
  })
  const { errors } = formState

  const entrarNaEquipe = () =>
    aceitar.mutate(undefined, { onSuccess: () => navegar('/agenda', { replace: true }) })

  const enviar = handleSubmit((dados) =>
    cadastrar.mutate(
      { ...dados, voltarPara: caminho },
      { onSuccess: (logado) => (logado ? entrarNaEquipe() : setConfirmarEmail(true)) },
    ),
  )

  if (carregando || convite.isPending) {
    return (
      <div className="app-centro">
        <FoamLoader grande rotulo="Abrindo o convite" />
      </div>
    )
  }

  if (convite.isError || !convite.data?.valido) {
    return (
      <div className="app-form">
        <Cabecalho
          titulo="Convite inválido"
          texto="Este link expirou, já foi usado ou foi substituído por um novo. Peça um novo convite ao responsável pelo lava-jato."
        />
        <Link className="ws-btn ws-btn--secondary" to="/entrar">
          Ir para o login
        </Link>
      </div>
    )
  }

  const { lavaJatoNome, funcionarioNome } = convite.data
  const erro = aceitar.error ?? cadastrar.error

  if (confirmarEmail) {
    return (
      <div className="app-form">
        <Cabecalho
          titulo="Confirme seu e-mail"
          texto="Enviamos um link de confirmação. Ao confirmar, você volta para este convite e entra na equipe."
        />
      </div>
    )
  }

  // Logado: aceita com a conta atual (se ela ainda não for de outro lava-jato).
  if (sessao) {
    if (lavaJato) {
      return (
        <div className="app-form">
          <Cabecalho
            titulo="Esta conta já tem um lava-jato"
            texto={`Você está conectado como ${sessao.user.email} e já faz parte do ${lavaJato.nome}. Para entrar na equipe do ${lavaJatoNome}, saia e crie outra conta por este link.`}
          />
          <Botao variante="primario" carregando={sair.isPending} onClick={() => sair.mutate()}>
            Sair e continuar
          </Botao>
        </div>
      )
    }
    return (
      <div className="app-form">
        <Cabecalho
          titulo={`Entrar na equipe do ${lavaJatoNome}`}
          texto={`Você está conectado como ${sessao.user.email}. Ao confirmar, sua conta passa a ver a agenda e os clientes do lava-jato.`}
        />
        {erro && (
          <p className="ws-help ws-help--error" role="alert">
            {mensagemDeErro(erro)}
          </p>
        )}
        <Botao
          variante="primario"
          type="button"
          carregando={aceitar.isPending}
          onClick={entrarNaEquipe}
        >
          Entrar na equipe
        </Botao>
      </div>
    )
  }

  return (
    <form className="app-form" onSubmit={enviar} noValidate>
      <Cabecalho
        titulo={`Olá, ${funcionarioNome.split(' ')[0]}!`}
        texto={`Você foi convidado para a equipe do ${lavaJatoNome}. Crie sua senha para ver a agenda e os clientes.`}
      />
      <CampoTexto
        rotulo="Seu nome"
        placeholder="Ex.: Carlos Andrade"
        autoComplete="name"
        obrigatorio
        erro={errors.nome?.message}
        {...register('nome')}
      />
      <CampoTexto
        rotulo="E-mail"
        type="email"
        placeholder="nome@email.com"
        autoComplete="email"
        obrigatorio
        erro={errors.email?.message}
        {...register('email')}
      />
      <CampoTexto
        rotulo="Senha"
        type="password"
        placeholder="Mínimo de 8 caracteres"
        autoComplete="new-password"
        obrigatorio
        erro={errors.senha?.message}
        {...register('senha')}
      />
      <CampoTexto
        rotulo="Confirme a senha"
        type="password"
        placeholder="Repita a senha"
        autoComplete="new-password"
        obrigatorio
        erro={errors.confirmacao?.message}
        {...register('confirmacao')}
      />
      {erro && (
        <p className="ws-help ws-help--error" role="alert">
          {mensagemDeErro(erro)}
        </p>
      )}
      <Botao
        type="submit"
        variante="primario"
        carregando={cadastrar.isPending || aceitar.isPending}
      >
        Criar conta e entrar
      </Botao>
      <p className="app-auth__alternar">
        Já tem conta?
        <Link to={`/entrar?redirect=${encodeURIComponent(caminho)}`}>
          Entrar
          <Icone nome="setaDireita" />
        </Link>
      </p>
    </form>
  )
}
