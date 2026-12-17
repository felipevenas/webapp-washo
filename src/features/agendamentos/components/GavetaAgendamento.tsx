import { useEhDono } from '@/shared/contexts/SessaoContext'
import { useState } from 'react'
import { Gaveta } from '@/shared/ui/Gaveta'
import { MenuDeAcoes } from '@/shared/ui/MenuDeAcoes'
import { Botao } from '@/shared/ui/Botao'
import { Placa } from '@/shared/ui/Placa'
import { ROTULO_DO_STATUS, StatusBadge } from '@/shared/ui/StatusBadge'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import { formatarCentavos } from '@/shared/utils/moeda'
import { formatarDiaMes, formatarDuracao, formatarHora, nomeDoDia } from '@/shared/utils/datas'
import {
  ROTULO_DA_CATEGORIA,
  fimPrevisto,
  tituloDoVeiculo,
  type AgendamentoDetalhado,
} from '@/features/agendamentos/domain/agendamento'
import { podeCancelar, proximoStatus, rotuloDaAcao } from '@/features/agendamentos/domain/status'
import {
  useExcluirAgendamento,
  useMudarStatus,
} from '@/features/agendamentos/hooks/useAgendamentos'
import { LinkDeAcompanhamento } from '@/features/agendamentos/components/LinkDeAcompanhamento'

interface GavetaAgendamentoProps {
  agendamento: AgendamentoDetalhado
  agora: Date
  aoFechar: () => void
  aoEditar: () => void
}

type Confirmacao = 'cancelar' | 'excluir' | null

/** Gaveta de detalhes do agendamento: identificação, detalhes, link do cliente e a próxima ação do fluxo. */
export function GavetaAgendamento({
  agendamento: a,
  agora,
  aoFechar,
  aoEditar,
}: GavetaAgendamentoProps) {
  const mudarStatus = useMudarStatus()
  const excluir = useExcluirAgendamento()
  const ehDono = useEhDono()
  const toast = useToast()
  const [confirmando, setConfirmando] = useState<Confirmacao>(null)

  const proximo = proximoStatus(a.status)
  const rotuloProximo = rotuloDaAcao(a.status)
  const avancando = mudarStatus.isPending && mudarStatus.variables?.status !== 'cancelado'
  const inicio = new Date(a.inicio)
  const sufixoPlaca = a.veiculo ? ` ${a.veiculo.placa}` : ''

  function avancar() {
    if (!proximo) return
    mudarStatus.mutate(
      { id: a.id, status: proximo },
      {
        onSuccess: (atualizado) =>
          toast.sucesso(
            `Status: ${ROTULO_DO_STATUS[atualizado.status]}`,
            atualizado.status === 'pronto'
              ? 'O link do cliente vale por mais 30 minutos.'
              : 'O cliente já vê a nova etapa no link de acompanhamento.',
          ),
        onError: (e) => toast.erro('Não foi possível atualizar o status', mensagemDeErro(e)),
      },
    )
  }

  function cancelar() {
    mudarStatus.mutate(
      { id: a.id, status: 'cancelado' },
      {
        onSuccess: () =>
          toast.sucesso('Agendamento cancelado', 'O link do cliente deixou de funcionar.'),
        onError: (e) => toast.erro('Não foi possível cancelar', mensagemDeErro(e)),
        onSettled: () => setConfirmando(null),
      },
    )
  }

  function confirmarExclusao() {
    excluir.mutate(a.id, {
      onSuccess: () => {
        toast.sucesso('Agendamento excluído')
        setConfirmando(null)
        aoFechar()
      },
      onError: (e) => {
        toast.erro('Não foi possível excluir', mensagemDeErro(e))
        setConfirmando(null)
      },
    })
  }

  return (
    <>
      <Gaveta
        aberta
        aoFechar={aoFechar}
        titulo={tituloDoVeiculo(a.veiculo)}
        topo={a.veiculo && <Placa valor={a.veiculo.placa} />}
        aposTitulo={<StatusBadge status={a.status} />}
        rodape={
          <>
            <MenuDeAcoes
              direcao="cima"
              acoes={[
                { rotulo: 'Editar', icone: 'editar', aoSelecionar: aoEditar },
                ...(podeCancelar(a.status)
                  ? [
                      {
                        rotulo: 'Cancelar',
                        icone: 'bloquear' as const,
                        aoSelecionar: () => setConfirmando('cancelar'),
                      },
                    ]
                  : []),
                ...(ehDono
                  ? [
                      {
                        rotulo: 'Excluir',
                        icone: 'lixeira' as const,
                        perigo: true,
                        aoSelecionar: () => setConfirmando('excluir'),
                      },
                    ]
                  : []),
              ]}
            />
            {rotuloProximo && (
              <Botao variante="primario" carregando={avancando} onClick={avancar}>
                {rotuloProximo}
              </Botao>
            )}
          </>
        }
      >
        <dl className="ws-dl">
          <dt>Cliente</dt>
          <dd>{a.cliente?.nome ?? '—'}</dd>
          <dt>Serviço</dt>
          <dd>
            {a.servico
              ? `${a.servico.nome} · ${ROTULO_DA_CATEGORIA[a.servico.categoria]}`
              : 'Serviço removido'}
          </dd>
          <dt>Início</dt>
          <dd>
            {nomeDoDia(inicio)}, {formatarDiaMes(inicio)} ·{' '}
            <span className="agenda-hora">
              {formatarHora(inicio)} – {formatarHora(fimPrevisto(a))}
            </span>
          </dd>
          <dt>Duração</dt>
          <dd>{formatarDuracao(a.duracao_minutos)}</dd>
          <dt>Valor</dt>
          <dd className="t-num">{formatarCentavos(a.preco_centavos)}</dd>
          <dt>Box</dt>
          <dd>{a.box?.nome ?? 'Sem box definido'}</dd>
          <dt>Funcionário</dt>
          <dd>{a.funcionario?.nome ?? 'Sem funcionário'}</dd>
          {a.observacoes && (
            <>
              <dt>Observações</dt>
              <dd style={{ fontWeight: 'normal', whiteSpace: 'pre-wrap' }}>{a.observacoes}</dd>
            </>
          )}
        </dl>

        <LinkDeAcompanhamento
          agendamento={a}
          cliente={a.cliente}
          veiculo={a.veiculo}
          agora={agora}
        />
      </Gaveta>

      <DialogoConfirmacao
        aberto={confirmando === 'cancelar'}
        titulo={`Cancelar o agendamento${sufixoPlaca}?`}
        texto="O horário fica livre na agenda e o link de acompanhamento do cliente deixa de funcionar."
        rotuloCancelar="Voltar"
        rotuloConfirmar="Cancelar"
        confirmando={mudarStatus.isPending}
        aoCancelar={() => setConfirmando(null)}
        aoConfirmar={cancelar}
      />

      <DialogoConfirmacao
        aberto={confirmando === 'excluir'}
        titulo={`Excluir o agendamento${sufixoPlaca}?`}
        texto="O registro sai da agenda e do histórico, e o link do cliente deixa de existir. Para manter o histórico, cancele em vez de excluir."
        rotuloCancelar="Voltar"
        rotuloConfirmar="Excluir"
        confirmando={excluir.isPending}
        aoCancelar={() => setConfirmando(null)}
        aoConfirmar={confirmarExclusao}
      />
    </>
  )
}
