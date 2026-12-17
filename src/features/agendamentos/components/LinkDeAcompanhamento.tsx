import { useId } from 'react'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { Icone } from '@/shared/ui/Icone'
import { linkDoWhatsApp, primeiroNome } from '@/shared/utils/whatsapp'
import { origemPublica } from '@/shared/utils/appUrl'
import { useToast } from '@/shared/contexts/ToastContext'
import { montarLinkAcompanhamento, situacaoDoLink } from '@/features/agendamentos/domain/link'
import type { Agendamento } from '@/features/agendamentos/domain/agendamento'
import './agenda.css'

interface LinkDeAcompanhamentoProps {
  agendamento: Pick<Agendamento, 'token_acompanhamento' | 'link_expira_em'>
  /** Para a mensagem do WhatsApp: quem recebe e qual carro. */
  cliente: { nome: string; telefone: string | null } | null
  veiculo: { modelo: string; placa: string } | null
  agora: Date
}

/** Link público que o cliente abre para ver o andamento da lavagem. */
export function LinkDeAcompanhamento({
  agendamento,
  cliente,
  veiculo,
  agora,
}: LinkDeAcompanhamentoProps) {
  const toast = useToast()
  const idTitulo = useId()
  const idSituacao = useId()
  const url = montarLinkAcompanhamento(origemPublica(), agendamento.token_acompanhamento)
  const situacao = situacaoDoLink(agendamento.link_expira_em, agora)
  const expirado = situacao.tipo === 'expirado'
  const carro = veiculo ? `seu ${veiculo.modelo} (${veiculo.placa})` : 'seu carro'
  const saudacao = cliente ? `Oi, ${primeiroNome(cliente.nome)}!` : 'Oi!'
  const whatsapp = linkDoWhatsApp(
    cliente?.telefone,
    `${saudacao} Acompanhe a lavagem de ${carro} por este link: ${url}`,
  )

  const ajuda =
    situacao.tipo === 'expirado'
      ? 'Link expirado.'
      : situacao.tipo === 'expira'
        ? `Expira às ${situacao.hora}.`
        : 'Vale até 30 minutos depois de a lavagem ficar pronta.'

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url)
      toast.sucesso('Link copiado', 'Envie para o cliente acompanhar a lavagem.')
    } catch {
      toast.erro('Não foi possível copiar', 'Selecione o link e copie manualmente.')
    }
  }

  return (
    <section className="agenda-link" aria-labelledby={idTitulo}>
      <h3 id={idTitulo} className="t-overline ws-muted app-sem-margem">
        Link do cliente
      </h3>
      <div className="agenda-link__linha">
        <CampoTexto
          rotulo="Acompanhamento da lavagem"
          readOnly
          value={url}
          aria-describedby={idSituacao}
          onFocus={(e) => e.currentTarget.select()}
        />
        <Botao icone="copiar" disabled={expirado} onClick={() => void copiar()}>
          Copiar
        </Botao>
      </div>
      {!expirado && (
        <a
          className="ws-btn ws-btn--secondary agenda-link__whatsapp"
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icone nome="whatsapp" />
          {cliente?.telefone ? 'Enviar no WhatsApp' : 'Enviar no WhatsApp (escolher contato)'}
        </a>
      )}
      <p id={idSituacao} className="t-caption ws-muted app-sem-margem">
        <Icone nome="relogio" pequeno /> {ajuda}
      </p>
    </section>
  )
}
