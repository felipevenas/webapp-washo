import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CHAVE_LAVA_JATO } from '@/shared/contexts/SessaoContext'
import { convitesSupabase } from '@/features/convites/services/convitesRepositorio'

const repositorio = convitesSupabase

export function useConvite(token: string) {
  return useQuery({
    queryKey: ['convite', token],
    queryFn: () => repositorio.ver(token),
    retry: false,
  })
}

export function useAceitarConvite(token: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => repositorio.aceitar(token),
    // A sessão passa a enxergar o lava-jato como funcionário.
    onSuccess: () => qc.invalidateQueries({ queryKey: CHAVE_LAVA_JATO }),
  })
}
