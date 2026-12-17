import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { aplicarTema } from '@/shared/design-system/washo'

type Tema = 'light' | 'dark'
const CHAVE = 'washo:tema'

interface ValorTema {
  tema: Tema
  alternar: () => void
}

const Contexto = createContext<ValorTema | null>(null)

function temaInicial(): Tema {
  const salvo = localStorage.getItem(CHAVE)
  if (salvo === 'light' || salvo === 'dark') return salvo
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Lembra a escolha do usuário e respeita `prefers-color-scheme` no primeiro acesso. */
export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(temaInicial)
  useEffect(() => aplicarTema(tema), [tema])
  const alternar = useCallback(() => {
    setTema((t) => {
      const novo = t === 'dark' ? 'light' : 'dark'
      localStorage.setItem(CHAVE, novo)
      return novo
    })
  }, [])
  const valor = useMemo(() => ({ tema, alternar }), [tema, alternar])
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useTema(): ValorTema {
  const v = useContext(Contexto)
  if (!v) throw new Error('useTema fora do TemaProvider')
  return v
}
