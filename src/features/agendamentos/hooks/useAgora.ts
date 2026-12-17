import { useEffect, useState } from 'react'

/** Relógio da tela (linha "agora", expiração do link). Atualiza a cada `intervaloMs`. */
export function useAgora(intervaloMs = 30_000): Date {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setAgora(new Date()), intervaloMs)
    return () => window.clearInterval(id)
  }, [intervaloMs])
  return agora
}
