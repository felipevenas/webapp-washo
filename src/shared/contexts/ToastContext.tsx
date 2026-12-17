import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Icone, type NomeIcone } from '@/shared/ui/Icone'

type TipoToast = 'sucesso' | 'erro' | 'info'

interface Toast {
  id: number
  tipo: TipoToast
  titulo: string
  texto?: string
}

interface ValorToast {
  sucesso: (titulo: string, texto?: string) => void
  erro: (titulo: string, texto?: string) => void
  info: (titulo: string, texto?: string) => void
}

const Contexto = createContext<ValorToast | null>(null)
const DURACAO_MS = 5000
const MAXIMO = 3

const CLASSE: Record<TipoToast, string> = {
  sucesso: 'ws-toast--success',
  erro: 'ws-toast--error',
  info: 'ws-toast--info',
}
const ICONE: Record<TipoToast, NomeIcone> = { sucesso: 'brilho', erro: 'alerta', info: 'info' }

/**
 * Toasts do Design System: no máximo 3, os mais novos embaixo; sucesso/info somem em 5 s
 * (pausa no hover e no foco), erro só some ao fechar.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const proximoId = useRef(1)
  const timers = useRef(new Map<number, number>())

  const remover = useCallback((id: number) => {
    window.clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((lista) => lista.filter((t) => t.id !== id))
  }, [])

  const agendar = useCallback(
    (id: number) =>
      timers.current.set(
        id,
        window.setTimeout(() => remover(id), DURACAO_MS),
      ),
    [remover],
  )

  const mostrar = useCallback(
    (tipo: TipoToast, titulo: string, texto?: string) => {
      const id = proximoId.current++
      setToasts((lista) => [...lista, { id, tipo, titulo, texto }].slice(-MAXIMO))
      if (tipo !== 'erro') agendar(id)
    },
    [agendar],
  )

  const pausar = (t: Toast) => {
    if (t.tipo === 'erro') return
    window.clearTimeout(timers.current.get(t.id))
  }
  const retomar = (t: Toast) => {
    if (t.tipo !== 'erro') agendar(t.id)
  }

  const valor = useMemo<ValorToast>(
    () => ({
      sucesso: (a, b) => mostrar('sucesso', a, b),
      erro: (a, b) => mostrar('erro', a, b),
      info: (a, b) => mostrar('info', a, b),
    }),
    [mostrar],
  )

  return (
    <Contexto.Provider value={valor}>
      {children}
      {createPortal(
        <div className="app-toasts" aria-live="polite">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`ws-toast ${CLASSE[t.tipo]}`}
              role={t.tipo === 'erro' ? 'alert' : 'status'}
              onMouseEnter={() => pausar(t)}
              onMouseLeave={() => retomar(t)}
              onFocus={() => pausar(t)}
              onBlur={() => retomar(t)}
            >
              <span className="ws-toast__ico">
                <Icone nome={ICONE[t.tipo]} />
              </span>
              <div>
                <div className="ws-toast__title">{t.titulo}</div>
                {t.texto && <div className="ws-toast__text">{t.texto}</div>}
              </div>
              <button className="ws-toast__close" aria-label="Fechar" onClick={() => remover(t.id)}>
                <Icone nome="fechar" pequeno />
              </button>
              {t.tipo !== 'erro' && <span className="ws-toast__bar" />}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </Contexto.Provider>
  )
}

export function useToast(): ValorToast {
  const v = useContext(Contexto)
  if (!v) throw new Error('useToast fora do ToastProvider')
  return v
}
