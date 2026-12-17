import { z } from 'zod'
import { normalizarPlaca } from '@/shared/utils/placa'

export const TIPOS_CHECKIN = ['pintura', 'vidros', 'rodas', 'objetos'] as const
export type TipoCheckin = (typeof TIPOS_CHECKIN)[number]

export const DEFINICOES_CHECKIN: readonly { tipo: TipoCheckin; titulo: string }[] = [
  { tipo: 'pintura', titulo: 'Pintura e riscos' },
  { tipo: 'vidros', titulo: 'Vidros e retrovisores' },
  { tipo: 'rodas', titulo: 'Rodas e pneus' },
  { tipo: 'objetos', titulo: 'Objetos pessoais' },
]

export const ESTADOS_CHECKIN = ['ok', 'avaria', 'na'] as const
export type EstadoCheckin = (typeof ESTADOS_CHECKIN)[number]

export const MAX_FOTOS_ENTRADA = 6
export const MAX_OBSERVACAO = 500
export const TIPOS_IMAGEM = ['image/jpeg', 'image/png', 'image/webp'] as const
export const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024

export interface PendenteCheckin {
  id: string
  inicio: string
  cliente_nome: string | null
  veiculo_placa: string | null
  veiculo_modelo: string | null
  veiculo_cor: string | null
  servico_nome: string | null
}

export const esquemaItemCheckin = z.object({
  tipo: z.enum(TIPOS_CHECKIN),
  estado: z.enum(ESTADOS_CHECKIN),
  observacao: z.string().trim().max(MAX_OBSERVACAO).nullable().optional(),
})

export const esquemaFotoCheckin = z.object({
  caminho: z.string().min(1),
  item_tipo: z.enum(TIPOS_CHECKIN).nullable(),
})

export type ItemCheckinRpc = z.output<typeof esquemaItemCheckin>
export type FotoCheckinRpc = z.output<typeof esquemaFotoCheckin>

export function encontrarPendentePorPlaca(
  pendentes: PendenteCheckin[],
  placa: string,
): PendenteCheckin | undefined {
  const normalizada = normalizarPlaca(placa)
  if (!normalizada.valid) return undefined
  return pendentes.find((p) => p.veiculo_placa === normalizada.value)
}

export interface DadosValidacaoCheckin {
  respostas: Partial<Record<TipoCheckin, EstadoCheckin>>
  observacoes: Partial<Record<TipoCheckin, string>>
  fotosEntradaQuantidade: number
  fotosAvaria: Partial<Record<TipoCheckin, boolean>>
}

export interface ValidacaoCheckin {
  valido: boolean
  erros: Partial<Record<TipoCheckin | 'fotos', string>>
  faltando: TipoCheckin[]
}

export function validarCheckin(dados: DadosValidacaoCheckin): ValidacaoCheckin {
  const erros: Partial<Record<TipoCheckin | 'fotos', string>> = {}
  const faltando: TipoCheckin[] = []
  for (const { tipo, titulo } of DEFINICOES_CHECKIN) {
    const resposta = dados.respostas[tipo]
    if (!resposta) {
      faltando.push(tipo)
      continue
    }
    if (resposta === 'avaria') {
      const observacao = (dados.observacoes[tipo] ?? '').trim()
      if (observacao.length < 3) {
        erros[tipo] = `Descreva a avaria em ${titulo.toLowerCase()}.`
      } else if (observacao.length > MAX_OBSERVACAO) {
        erros[tipo] = `Use até ${MAX_OBSERVACAO} caracteres.`
      } else if (!dados.fotosAvaria[tipo]) {
        erros[tipo] = 'Adicione uma foto da avaria.'
      }
    }
  }
  if (dados.fotosEntradaQuantidade < 1) {
    erros.fotos = 'Adicione pelo menos uma foto de entrada.'
  } else if (dados.fotosEntradaQuantidade > MAX_FOTOS_ENTRADA) {
    erros.fotos = `Use no máximo ${MAX_FOTOS_ENTRADA} fotos de entrada.`
  }
  return { valido: faltando.length === 0 && Object.keys(erros).length === 0, erros, faltando }
}

export function itensParaRpc(
  respostas: Partial<Record<TipoCheckin, EstadoCheckin>>,
  observacoes: Partial<Record<TipoCheckin, string>>,
): ItemCheckinRpc[] {
  return DEFINICOES_CHECKIN.map(({ tipo }) => ({
    tipo,
    estado: respostas[tipo] ?? 'na',
    observacao:
      respostas[tipo] === 'avaria'
        ? (observacoes[tipo] ?? '').trim() || null
        : null,
  }))
}

export function extensaoDaImagem(tipoMime: string): 'jpg' | 'png' | 'webp' | null {
  if (tipoMime === 'image/jpeg') return 'jpg'
  if (tipoMime === 'image/png') return 'png'
  if (tipoMime === 'image/webp') return 'webp'
  return null
}

export function validarArquivoImagem(arquivo: { type: string; size: number }): string | null {
  if (!extensaoDaImagem(arquivo.type)) {
    return 'Use uma imagem JPG, PNG ou WebP.'
  }
  if (arquivo.size > TAMANHO_MAXIMO_FOTO) {
    return 'A imagem deve ter até 5 MB.'
  }
  if (arquivo.size === 0) return 'Arquivo vazio.'
  return null
}

export function caminhoDaFoto(
  lavaJatoId: string,
  agendamentoId: string,
  arquivoId: string,
  extensao: 'jpg' | 'png' | 'webp',
): string {
  return `${lavaJatoId}/${agendamentoId}/${arquivoId}.${extensao}`
}
