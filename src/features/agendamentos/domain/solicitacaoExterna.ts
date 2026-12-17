import { z } from 'zod'
import type { ServicoRow, SolicitacaoAgendamentoRow } from '@/shared/api/database.types'
import { formatarDiaMes, formatarHora } from '@/shared/utils/datas'
import { linkDoWhatsApp, primeiroNome } from '@/shared/utils/whatsapp'
import { montarUrlPublica } from '@/shared/utils/appUrl'

export type SolicitacaoExterna = SolicitacaoAgendamentoRow & {
  servico: Pick<ServicoRow, 'id' | 'nome'> | null
}

export const esquemaRespostaAceiteExterno = z.union([
  z.object({
    ok: z.literal(true),
    agendamento_id: z.string(),
    inicio: z.string(),
    token: z.string().regex(/^[0-9a-f]{64}$/),
    cliente_nome: z.string(),
    cliente_telefone: z.string(),
    veiculo_placa: z.string(),
    veiculo_modelo: z.string(),
    servico_nome: z.string(),
  }),
  z.object({ ok: z.literal(false), erro: z.string() }),
])
export type RespostaAceiteExterno = z.output<typeof esquemaRespostaAceiteExterno>

export const esquemaRespostaRecusaExterna = z.union([
  z.object({ ok: z.literal(true) }),
  z.object({ ok: z.literal(false), erro: z.string() }),
])

const MENSAGENS_ERRO: Record<string, string> = {
  permissao: 'Você não tem permissão para decidir agendamentos externos.',
  nao_encontrada: 'Esta solicitação não existe mais ou é de outro lava-jato.',
  ja_decidida: 'Esta solicitação já foi aceita ou recusada.',
  servico: 'O serviço desta solicitação não está mais disponível.',
  lotado: 'O horário já está cheio na agenda. Recuse ou combine outro horário com o cliente.',
}

export function mensagemErroExterno(erro: string): string {
  return MENSAGENS_ERRO[erro] ?? 'Não foi possível concluir a ação. Tente de novo.'
}

/** Mensagem de confirmação com o link público de acompanhamento do veículo. */
export function whatsappDeConfirmacaoExterna(
  resposta: Extract<RespostaAceiteExterno, { ok: true }>,
  origem: string,
): string {
  const data = new Date(resposta.inicio)
  const carro = `${resposta.veiculo_modelo} (${resposta.veiculo_placa})`
  const link = montarUrlPublica(`/acompanhar/${encodeURIComponent(resposta.token)}`, origem)
  return linkDoWhatsApp(
    resposta.cliente_telefone,
    `Oi, ${primeiroNome(resposta.cliente_nome)}! Seu agendamento de ${resposta.servico_nome} para o ${carro} foi confirmado para ${formatarDiaMes(data)} às ${formatarHora(data)}. Acompanhe a lavagem por este link: ${link}`,
  )
}
