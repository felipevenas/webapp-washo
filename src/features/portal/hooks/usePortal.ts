import { useMutation, useQuery } from '@tanstack/react-query'
import {
  portalSupabase,
  type PortalRepositorio,
} from '@/features/portal/services/portalRepositorio'
import {
  dataPortalValida,
  type DadosClientePortal,
} from '@/features/portal/domain/portal'

const repositorio: PortalRepositorio = portalSupabase

export function usePortalLavaJato(slug: string) {
  return useQuery({
    queryKey: ['portal', slug, 'lava-jato'],
    queryFn: () => repositorio.obterLavaJato(slug),
    enabled: Boolean(slug),
    retry: false,
  })
}

export function useHorariosPortal(slug: string, servicoId: string, data: string) {
  return useQuery({
    queryKey: ['portal', slug, 'horarios', servicoId, data],
    queryFn: () => repositorio.horariosDisponiveis(slug, servicoId, data),
    enabled: Boolean(slug && servicoId && dataPortalValida(data)),
  })
}

export interface AgendarPortalEntrada {
  slug: string
  servicoId: string
  data: string
  hora: string
  dados: DadosClientePortal
}

export function useAgendarPortal() {
  return useMutation({
    mutationFn: ({ slug, servicoId, data, hora, dados }: AgendarPortalEntrada) =>
      repositorio.agendar(slug, servicoId, data, hora, dados),
  })
}
