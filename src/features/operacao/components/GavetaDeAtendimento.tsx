import { useState } from 'react'
import { Botao } from '@/shared/ui/Botao'
import { CampoSelecao } from '@/shared/ui/Campo'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { Gaveta } from '@/shared/ui/Gaveta'
import { MenuDeAcoes } from '@/shared/ui/MenuDeAcoes'
import { Placa } from '@/shared/ui/Placa'
import { StatusBadge } from '@/shared/ui/StatusBadge'
import { useToast } from '@/shared/contexts/ToastContext'
import { ErroApi, mensagemDeErro } from '@/shared/api/erros'
import { formatarCentavos } from '@/shared/utils/moeda'
import { formatarDuracao, formatarHora } from '@/shared/utils/datas'
import {
  fimPrevistoDoAtendimento,
  podeCancelar,
  proximoStatus,
  rotuloDaAcao,
  type AtendimentoOperacao,
} from '@/features/operacao/domain/operacao'
import {
  useBoxesDaOperacao,
  useDefinirBoxDaOperacao,
  useMudarStatusDaOperacao,
} from '@/features/operacao/hooks/useOperacao'

interface GavetaDeAtendimentoProps {
  atendimento: AtendimentoOperacao
  aoFechar: () => void
}

export function GavetaDeAtendimento({ atendimento: a, aoFechar }: GavetaDeAtendimentoProps) {
  const { data: boxes = [] } = useBoxesDaOperacao()
  const mudarStatus = useMudarStatusDaOperacao()
  const definirBox = useDefinirBoxDaOperacao()
  const toast = useToast()
  const [confirmandoCancelar, setConfirmandoCancelar] = useState(false)

  const proximo = proximoStatus(a.status)
  const rotuloProximo = rotuloDaAcao(a.status)
  const avancando = mudarStatus.isPending
  const inicio = new Date(a.inicio)
  const fim = fimPrevistoDoAtendimento(a)
  const sufixoPlaca = a.veiculo_placa ? ` ${a.veiculo_placa}` : ''
  const opcoesBox = [...boxes]
  if (a.box_id && !opcoesBox.some((b) => b.id === a.box_id)) {
    opcoesBox.push({
      id: a.box_id,
      nome: a.box_nome ?? 'Box atual',
      ordem: 0,
      ativo: false,
    })
  }

  function avancar() {
    if (!proximo) return
    mudarStatus.mutate(
      { id: a.id, status: proximo },
      {
        onSuccess: () =>
          toast.sucesso(
            `Atendimento: ${proximo === 'pronto' ? 'Pronto' : (rotuloProximo ?? 'Atualizado')}`,
            proximo === 'pronto'
              ? 'Avise o cliente para retirar o veículo.'
              : 'A etapa seguinte já aparece no quadro.',
          ),
        onError: (e) => toast.erro('Não foi possível avançar', mensagemDeErro(e)),
      },
    )
  }

  function cancelar() {
    mudarStatus.mutate(
      { id: a.id, status: 'cancelado' },
      {
        onSuccess: () => {
          toast.sucesso('Atendimento cancelado', 'O link do cliente deixou de funcionar.')
          setConfirmandoCancelar(false)
          aoFechar()
        },
        onError: (e) => {
          toast.erro('Não foi possível cancelar', mensagemDeErro(e))
          setConfirmandoCancelar(false)
        },
      },
    )
  }

  function mudarBox(valor: string) {
    definirBox.mutate(
      { id: a.id, boxId: valor || null },
      {
        onSuccess: () => toast.sucesso('Box atualizado'),
        onError: (e) =>
          toast.erro(
            'Não foi possível definir o box',
            e instanceof ErroApi && e.codigo === '23505'
              ? 'Este box já está ocupado por outro atendimento ativo.'
              : mensagemDeErro(e),
          ),
      },
    )
  }

  return (
    <>
      <Gaveta
        aberta
        aoFechar={aoFechar}
        titulo={`${a.veiculo_modelo ?? 'Veículo'}${a.veiculo_cor ? ` · ${a.veiculo_cor}` : ''}`}
        topo={a.veiculo_placa && <Placa valor={a.veiculo_placa} />}
        aposTitulo={<StatusBadge status={a.status} />}
        rodape={
          <>
            <MenuDeAcoes
              direcao="cima"
              acoes={
                podeCancelar(a.status)
                  ? [
                      {
                        rotulo: 'Cancelar atendimento',
                        icone: 'bloquear',
                        perigo: true,
                        aoSelecionar: () => setConfirmandoCancelar(true),
                      },
                    ]
                  : []
              }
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
          <dd>{a.cliente_nome ?? '—'}</dd>
          <dt>Serviço</dt>
          <dd>{a.servico_nome ?? 'Serviço removido'}</dd>
          <dt>Início</dt>
          <dd>
            <span className="t-num">
              {formatarHora(inicio)} – {formatarHora(fim)}
            </span>
          </dd>
          <dt>Duração</dt>
          <dd>{formatarDuracao(a.duracao_minutos)}</dd>
          <dt>Valor</dt>
          <dd className="t-num">{formatarCentavos(a.preco_centavos)}</dd>
          <dt>Funcionário</dt>
          <dd>{a.funcionario_nome ?? 'Sem funcionário'}</dd>
        </dl>

        <CampoSelecao
          rotulo="Box"
          placeholder="Sem box definido"
          value={a.box_id ?? ''}
          disabled={definirBox.isPending}
          ajuda="Dois atendimentos ativos não podem ocupar o mesmo box."
          onChange={(e) => mudarBox(e.target.value)}
        >
          {opcoesBox.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nome}
              {b.ativo ? '' : ' (inativo)'}
            </option>
          ))}
        </CampoSelecao>
      </Gaveta>

      <DialogoConfirmacao
        aberto={confirmandoCancelar}
        titulo={`Cancelar o atendimento${sufixoPlaca}?`}
        texto="O veículo sai do quadro de operação e o link de acompanhamento do cliente deixa de funcionar."
        rotuloCancelar="Manter atendimento"
        rotuloConfirmar="Cancelar atendimento"
        confirmando={mudarStatus.isPending}
        aoCancelar={() => setConfirmandoCancelar(false)}
        aoConfirmar={cancelar}
      />
    </>
  )
}
