import { useState, type FormEvent } from 'react'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { useToast } from '@/shared/contexts/ToastContext'
import { useSessao } from '@/shared/contexts/SessaoContext'
import { mensagemDeErro } from '@/shared/api/erros'
import type { PerfilRow } from '@/shared/api/database.types'
import { esquemaPerfil } from '@/features/configuracoes/domain/configuracao'
import {
  usePerfil,
  useSalvarPerfil,
} from '@/features/configuracoes/hooks/useConfiguracoes'

function FormularioConta({ perfil }: { perfil: PerfilRow }) {
  const { usuario } = useSessao()
  const salvar = useSalvarPerfil()
  const toast = useToast()
  const [nome, setNome] = useState(perfil.nome)
  const [erro, setErro] = useState<string | undefined>()

  function enviar(e: FormEvent) {
    e.preventDefault()
    const resultado = esquemaPerfil.safeParse({ nome })
    if (!resultado.success) {
      setErro(resultado.error.issues[0]?.message ?? 'Nome inválido.')
      return
    }
    setErro(undefined)
    salvar.mutate(resultado.data.nome, {
      onSuccess: () => toast.sucesso('Perfil atualizado'),
      onError: (falha) => toast.erro('Não foi possível salvar', mensagemDeErro(falha)),
    })
  }

  return (
    <form className="app-form" onSubmit={enviar} noValidate>
      <div className="app-form__grade">
        <CampoTexto
          rotulo="Seu nome"
          obrigatorio
          value={nome}
          erro={erro}
          onChange={(e) => setNome(e.target.value)}
        />
        <CampoTexto
          rotulo="E-mail da conta"
          value={usuario?.email ?? ''}
          readOnly
          disabled
          ajuda="O e-mail de acesso é o mesmo da conta."
        />
      </div>
      <div className="app-form__acoes">
        <Botao variante="primario" type="submit" carregando={salvar.isPending}>
          Salvar perfil
        </Botao>
      </div>
    </form>
  )
}

export function SecaoConta() {
  const { data, isPending, isError, error, refetch } = usePerfil()
  if (isPending) return <EsqueletoDeLista rotulo="Carregando perfil" linhas={2} />
  if (isError || !data) {
    return (
      <EstadoVazio
        erro
        titulo="Não foi possível carregar o perfil"
        texto={mensagemDeErro(error)}
        acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
      />
    )
  }
  return <FormularioConta key={data.id} perfil={data} />
}
