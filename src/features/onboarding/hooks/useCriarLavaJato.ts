import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CHAVE_LAVA_JATO } from '@/shared/contexts/SessaoContext'
import { criarLavaJato } from '@/features/onboarding/services/onboardingService'

export function useCriarLavaJato() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: criarLavaJato,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CHAVE_LAVA_JATO }),
  })
}
