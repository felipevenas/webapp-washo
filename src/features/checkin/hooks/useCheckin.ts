import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import {
  checkinSupabase,
  type CheckinRepositorio,
} from '@/features/checkin/services/checkinRepositorio'
import type {
  FotoCheckinRpc,
  ItemCheckinRpc,
  TipoCheckin,
} from '@/features/checkin/domain/checkin'

const repositorio: CheckinRepositorio = checkinSupabase

const chave = (lavaJatoId: string) => ['checkin', lavaJatoId] as const

export function usePendentesCheckin() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: [...chave(lavaJatoId), 'pendentes'],
    queryFn: () => repositorio.listarPendentes(lavaJatoId),
    refetchInterval: 30_000,
  })
}

export interface FotoParaEnviar {
  arquivo: File
  item_tipo: TipoCheckin | null
}

export interface ConfirmarCheckinEntrada {
  agendamentoId: string
  itens: ItemCheckinRpc[]
  fotos: FotoParaEnviar[]
}

export function useConfirmarCheckin() {
  const lavaJatoId = useLavaJatoId()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ agendamentoId, itens, fotos }: ConfirmarCheckinEntrada) => {
      const caminhos: string[] = []
      try {
        const fotosRpc: FotoCheckinRpc[] = []
        for (const foto of fotos) {
          const caminho = await repositorio.enviarFoto(lavaJatoId, agendamentoId, foto.arquivo)
          caminhos.push(caminho)
          fotosRpc.push({ caminho, item_tipo: foto.item_tipo })
        }
        await repositorio.confirmar(agendamentoId, itens, fotosRpc)
      } catch (erro) {
        if (caminhos.length) {
          await Promise.allSettled(caminhos.map((c) => repositorio.removerFoto(c)))
        }
        throw erro
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['checkin', lavaJatoId] })
      void queryClient.invalidateQueries({ queryKey: ['operacao', lavaJatoId] })
      void queryClient.invalidateQueries({ queryKey: ['agendamentos'] })
    },
  })
}
