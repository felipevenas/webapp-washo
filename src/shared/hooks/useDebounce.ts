import { useEffect, useState } from 'react'

export function useDebounce<T>(valor: T, atraso = 350): T {
  const [adiado, setAdiado] = useState(valor)

  useEffect(() => {
    const temporizador = window.setTimeout(() => setAdiado(valor), atraso)
    return () => window.clearTimeout(temporizador)
  }, [valor, atraso])

  return adiado
}
