import { useSyncExternalStore } from 'react'

/** Mesmo ponto de quebra do layout do app (≤ 900 px): a grade semanal vira lista por dia. */
const CONSULTA = '(max-width: 900px)'

function assinar(aoMudar: () => void) {
  const mq = window.matchMedia(CONSULTA)
  mq.addEventListener('change', aoMudar)
  return () => mq.removeEventListener('change', aoMudar)
}

export function useTelaEstreita(): boolean {
  return useSyncExternalStore(
    assinar,
    () => window.matchMedia(CONSULTA).matches,
    () => false,
  )
}
