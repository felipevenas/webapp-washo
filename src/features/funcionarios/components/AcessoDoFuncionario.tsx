import { useId, useState } from 'react'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { Icone } from '@/shared/ui/Icone'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { useToast } from '@/shared/contexts/ToastContext'
import { useSessao } from '@/shared/contexts/SessaoContext'
import { mensagemDeErro } from '@/shared/api/erros'
import { formatarDiaMes, formatarHora } from '@/shared/utils/datas'
import type { Funcionario } from '@/features/funcionarios/domain/funcionario'
import {
  linkDoConvite,
  linkDoWhatsApp,
  mensagemDoConvite,
  situacaoDoAcesso,
} from '@/features/funcionarios/domain/acesso'
import type { ConviteGerado } from '@/features/funcionarios/services/acessoRepositorio'
import {
  useConvitePendente,
  useGerarConvite,
  useRemoverAcesso,
} from '@/features/funcionarios/hooks/useAcesso'

function quando(iso: string) {
  const d = new Date(iso)
  return `${formatarDiaMes(d)} às ${formatarHora(d)}`
}

/**
 * Acesso do funcionário ao Washô: gera o link de convite (uso único, 72 h) para mandar por
 * WhatsApp, mostra o convite pendente ou a conta ativa, e remove o acesso.
 */
export function AcessoDoFuncionario({ funcionario }: { funcionario: Funcionario }) {
  const idTitulo = useId()
  const toast = useToast()
  const { lavaJato } = useSessao()
  const convite = useConvitePendente(funcionario.id)
  const gerar = useGerarConvite(funcionario.id)
  const remover = useRemoverAcesso(funcionario.id)
  // O token só existe aqui, logo após gerar: o banco guarda apenas o hash.
  const [gerado, setGerado] = useState<ConviteGerado | null>(null)
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false)

  const situacao = situacaoDoAcesso(funcionario, convite.data ?? null, new Date())
  const link = gerado ? linkDoConvite(window.location.origin, gerado.token) : null
  const mensagem = link
    ? mensagemDoConvite(funcionario.nome, lavaJato?.nome ?? 'lava-jato', link)
    : ''

  function gerarConvite() {
    gerar.mutate(undefined, {
      onSuccess: (r) => {
        setGerado(r)
        toast.sucesso('Convite gerado', 'Envie o link para o funcionário criar a senha.')
      },
      onError: (e) => toast.erro('Não foi possível gerar o convite', mensagemDeErro(e)),
    })
  }

  async function copiar() {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      toast.sucesso('Link copiado')
    } catch {
      toast.erro('Não foi possível copiar', 'Selecione o link e copie manualmente.')
    }
  }

  const descricao = {
    conta:
      'Tem conta e entra no Washô com o próprio e-mail. Vê a agenda, os clientes e os veículos.',
    convite: convite.data ? `Convite enviado, vale até ${quando(convite.data.expira_em)}.` : '',
    'sem-acesso': 'Ainda não entra no Washô. Gere um convite para ele criar a senha.',
    inativo: 'Funcionário inativo não entra no Washô. Reative para convidar.',
  }[situacao]

  return (
    <section className="app-acesso" aria-labelledby={idTitulo}>
      <div className="app-acesso__cabecalho">
        <span className="app-acesso__icone" aria-hidden="true">
          <Icone nome={situacao === 'conta' ? 'chave' : 'convidar'} />
        </span>
        <div>
          <h3 id={idTitulo} className="t-body-strong app-sem-margem">
            Acesso ao Washô
          </h3>
          <p className="t-caption ws-muted app-sem-margem">
            {convite.isPending
              ? 'Verificando…'
              : convite.isError
                ? 'Não foi possível verificar o convite.'
                : descricao}
          </p>
        </div>
      </div>

      {link ? (
        <div className="app-acesso__link">
          <CampoTexto
            rotulo="Link de convite"
            readOnly
            value={link}
            ajuda={`Uso único. Vale até ${quando(gerado!.expira_em)}. Ao gerar outro, este deixa de valer.`}
            onFocus={(e) => e.currentTarget.select()}
          />
          <div className="app-acesso__acoes">
            <a
              className="ws-btn ws-btn--primary"
              href={linkDoWhatsApp(funcionario.telefone, mensagem)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icone nome="whatsapp" />
              Enviar no WhatsApp
            </a>
            <Botao icone="copiar" onClick={() => void copiar()}>
              Copiar link
            </Botao>
          </div>
        </div>
      ) : (
        situacao !== 'inativo' &&
        situacao !== 'conta' && (
          <div className="app-acesso__acoes">
            <Botao
              icone="convidar"
              variante="primario"
              carregando={gerar.isPending}
              onClick={gerarConvite}
            >
              {situacao === 'convite' ? 'Gerar novo convite' : 'Gerar convite'}
            </Botao>
          </div>
        )
      )}

      {(situacao === 'conta' || situacao === 'convite') && (
        <div className="app-acesso__acoes">
          <Botao variante="perigo" icone="bloquear" onClick={() => setConfirmandoRemocao(true)}>
            {situacao === 'conta' ? 'Remover acesso' : 'Cancelar convite'}
          </Botao>
        </div>
      )}

      <DialogoConfirmacao
        aberto={confirmandoRemocao}
        titulo={
          situacao === 'conta' ? `Remover o acesso de ${funcionario.nome}?` : 'Cancelar o convite?'
        }
        texto={
          situacao === 'conta'
            ? 'Ele sai do Washô na hora e não entra mais com essa conta. O cadastro e o histórico continuam.'
            : 'O link enviado deixa de funcionar.'
        }
        rotuloConfirmar={situacao === 'conta' ? 'Remover acesso' : 'Cancelar convite'}
        rotuloCancelar="Voltar"
        confirmando={remover.isPending}
        aoCancelar={() => setConfirmandoRemocao(false)}
        aoConfirmar={() =>
          remover.mutate(undefined, {
            onSuccess: () => {
              setConfirmandoRemocao(false)
              setGerado(null)
              toast.sucesso(situacao === 'conta' ? 'Acesso removido' : 'Convite cancelado')
            },
            onError: (e) => toast.erro('Não foi possível concluir', mensagemDeErro(e)),
          })
        }
      />
    </section>
  )
}
