import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { CampoTexto } from '@/shared/ui/Campo'
import { Botao } from '@/shared/ui/Botao'
import { FoamLoader } from '@/shared/ui/Carregando'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import {
  esquemaRedefinirSenha,
  type DadosRedefinirSenha,
} from '@/features/autenticacao/domain/credenciais'
import {
  useRedefinirSenha,
  useSessaoDeRecuperacao,
} from '@/features/autenticacao/hooks/useAutenticacao'

export default function PaginaRedefinirSenha() {
  const navegar = useNavigate()
  const toast = useToast()
  const sessao = useSessaoDeRecuperacao()
  const redefinir = useRedefinirSenha()
  const { register, handleSubmit, formState } = useForm<DadosRedefinirSenha>({
    resolver: zodResolver(esquemaRedefinirSenha),
    defaultValues: { senha: '', confirmacao: '' },
  })
  const { errors } = formState

  const enviar = handleSubmit((dados) =>
    redefinir.mutate(dados.senha, {
      onSuccess: () => {
        toast.sucesso('Senha atualizada', 'Use a nova senha para entrar no Washô.')
        navegar('/', { replace: true })
      },
    }),
  )

  if (sessao.isPending) {
    return <FoamLoader rotulo="Validando o link de recuperação" />
  }

  if (sessao.isError || !sessao.data) {
    return (
      <div className="app-auth-form app-form">
        <p className="ws-help ws-help--error" role="alert">
          O link expirou ou já foi usado. Peça um novo link para redefinir a senha.
        </p>
        <Link to="/recuperar-senha" className="ws-btn ws-btn--primary app-auth__cta">
          Pedir novo link
        </Link>
        <p className="app-auth__alternar">
          <Link to="/entrar">Voltar para o login</Link>
        </p>
      </div>
    )
  }

  return (
    <form className="app-auth-form app-form" onSubmit={enviar} noValidate>
      <CampoTexto
        rotulo="Nova senha"
        placeholder="Mínimo de 8 caracteres"
        type="password"
        autoComplete="new-password"
        obrigatorio
        erro={errors.senha?.message}
        {...register('senha')}
      />
      <CampoTexto
        rotulo="Confirmar nova senha"
        placeholder="Repita a nova senha"
        type="password"
        autoComplete="new-password"
        obrigatorio
        erro={errors.confirmacao?.message}
        {...register('confirmacao')}
      />
      {redefinir.isError && (
        <p className="ws-help ws-help--error" role="alert">
          {mensagemDeErro(redefinir.error)}
        </p>
      )}
      <Botao
        type="submit"
        variante="primario"
        carregando={redefinir.isPending}
        className="app-auth__cta"
      >
        Salvar nova senha
      </Botao>
      <p className="app-auth__alternar">
        <Link to="/entrar">Voltar para o login</Link>
      </p>
    </form>
  )
}
