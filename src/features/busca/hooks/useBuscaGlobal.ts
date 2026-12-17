import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useLavaJatoId } from '@/shared/contexts/SessaoContext'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { termosDeBusca } from '@/features/busca/domain/busca'
import { buscaSupabase } from '@/features/busca/services/buscaRepositorio'

const repositorio = buscaSupabase

export function useBuscaGlobal(entrada: string) {
  const lavaJatoId = useLavaJatoId()
  const termos = termosDeBusca(useDebounce(entrada, 250))
  const consulta = useQuery({
    queryKey: ['busca', lavaJatoId, termos],
    queryFn: () => repositorio.buscar(lavaJatoId, termos!),
    enabled: Boolean(termos),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  })
  return { ...consulta, ativa: Boolean(termos) }
}
