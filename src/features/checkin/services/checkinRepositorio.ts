import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import { inicioDoDia, somarDias } from '@/shared/utils/datas'
import type { AgendamentoRow } from '@/shared/api/database.types'
import {
  caminhoDaFoto,
  extensaoDaImagem,
  type FotoCheckinRpc,
  type ItemCheckinRpc,
  type PendenteCheckin,
} from '@/features/checkin/domain/checkin'

type LinhaPendente = Pick<AgendamentoRow, 'id' | 'inicio'> & {
  cliente: { nome: string } | null
  veiculo: { placa: string; modelo: string; cor: string | null } | null
  servico: { nome: string } | null
}

export interface CheckinRepositorio {
  listarPendentes(lavaJatoId: string): Promise<PendenteCheckin[]>
  enviarFoto(lavaJatoId: string, agendamentoId: string, arquivo: File): Promise<string>
  removerFoto(caminho: string): Promise<void>
  confirmar(
    agendamentoId: string,
    itens: ItemCheckinRpc[],
    fotos: FotoCheckinRpc[],
  ): Promise<void>
}

const BUCKET = 'checkin-fotos'

export const checkinSupabase: CheckinRepositorio = {
  async listarPendentes(lavaJatoId) {
    const hoje = inicioDoDia(new Date())
    const amanha = somarDias(hoje, 1)
    const { data, error } = await supabase
      .from('agendamentos')
      .select(
        'id, inicio, cliente:clientes(nome), veiculo:veiculos(placa, modelo, cor), servico:servicos(nome)',
      )
      .eq('lava_jato_id', lavaJatoId)
      .eq('status', 'aguardando')
      .gte('inicio', hoje.toISOString())
      .lt('inicio', amanha.toISOString())
      .order('inicio')
    if (error) throw traduzirErroSupabase(error)
    return ((data ?? []) as unknown as LinhaPendente[]).map((linha) => ({
      id: linha.id,
      inicio: linha.inicio,
      cliente_nome: linha.cliente?.nome ?? null,
      veiculo_placa: linha.veiculo?.placa ?? null,
      veiculo_modelo: linha.veiculo?.modelo ?? null,
      veiculo_cor: linha.veiculo?.cor ?? null,
      servico_nome: linha.servico?.nome ?? null,
    }))
  },

  async enviarFoto(lavaJatoId, agendamentoId, arquivo) {
    const extensao = extensaoDaImagem(arquivo.type)
    if (!extensao) throw new Error('Use uma imagem JPG, PNG ou WebP.')
    const caminho = caminhoDaFoto(lavaJatoId, agendamentoId, crypto.randomUUID(), extensao)
    const { error } = await supabase.storage.from(BUCKET).upload(caminho, arquivo, {
      upsert: false,
      contentType: arquivo.type,
    })
    if (error) throw traduzirErroSupabase(error)
    return caminho
  },

  async removerFoto(caminho) {
    await supabase.storage.from(BUCKET).remove([caminho])
  },

  async confirmar(agendamentoId, itens, fotos) {
    const { error } = await supabase.rpc('confirmar_checkin', {
      p_agendamento_id: agendamentoId,
      p_itens: itens,
      p_fotos: fotos,
    })
    if (error) throw traduzirErroSupabase(error)
  },
}
