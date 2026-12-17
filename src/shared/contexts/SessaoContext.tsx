import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import type { LavaJatoRow, Papel } from '@/shared/api/database.types'

interface ValorSessao {
  carregando: boolean
  sessao: Session | null
  usuario: User | null
  lavaJato: LavaJatoRow | null
  /** Dono do lava-jato ou funcionário com conta; null sem lava-jato. */
  papel: Papel | null
  erro: Error | null
}

const Contexto = createContext<ValorSessao | null>(null)

export const CHAVE_LAVA_JATO = ['sessao', 'lava-jato'] as const

/**
 * O RLS só deixa ver o lava-jato de que o usuário é dono ou funcionário ativo com conta
 * (um usuário nunca é os dois). O papel sai de quem é o dono.
 */
async function buscarMeuLavaJato(
  usuarioId: string,
): Promise<{ lavaJato: LavaJatoRow; papel: Papel } | null> {
  const { data, error } = await supabase.from('lava_jatos').select('*').limit(1).maybeSingle()
  if (error) throw traduzirErroSupabase(error)
  if (!data) return null
  return { lavaJato: data, papel: data.dono_id === usuarioId ? 'dono' : 'funcionario' }
}

/** Sessão do Supabase Auth + lava-jato do usuário (tenant, 1:1). */
export function SessaoProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Session | null>(null)
  const [iniciando, setIniciando] = useState(true)
  const queryClient = useQueryClient()
  // undefined = ainda não sabemos quem está logado (antes do primeiro evento).
  const usuarioAnterior = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setSessao(data.session)
      setIniciando(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_evento, nova) => {
      // Troca de usuário (saída, entrada ou outra conta em outra aba): nada do cache anterior
      // pode vazar para o próximo. Compara pelo id porque SIGNED_IN também dispara ao voltar
      // para a aba, e limpar o cache aí desligaria as consultas ativas das invalidações.
      const idNovo = nova?.user.id ?? null
      if (usuarioAnterior.current !== undefined && usuarioAnterior.current !== idNovo) {
        queryClient.clear()
      }
      usuarioAnterior.current = idNovo
      setSessao(nova)
    })
    return () => data.subscription.unsubscribe()
  }, [queryClient])

  const usuario = sessao?.user ?? null
  const consulta = useQuery({
    queryKey: [...CHAVE_LAVA_JATO, usuario?.id],
    queryFn: () => buscarMeuLavaJato(usuario!.id),
    enabled: Boolean(usuario),
    staleTime: Infinity,
  })

  const valor = useMemo<ValorSessao>(
    () => ({
      carregando: iniciando || (Boolean(usuario) && consulta.isPending),
      sessao,
      usuario,
      lavaJato: consulta.data?.lavaJato ?? null,
      papel: consulta.data?.papel ?? null,
      erro: consulta.error,
    }),
    [iniciando, sessao, usuario, consulta.isPending, consulta.data, consulta.error],
  )

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useSessao(): ValorSessao {
  const v = useContext(Contexto)
  if (!v) throw new Error('useSessao fora do SessaoProvider')
  return v
}

/** True para o dono; funcionário não vê faturamento, serviços nem equipe, e não exclui. */
export function useEhDono(): boolean {
  return useSessao().papel === 'dono'
}

/** Id do lava-jato logado; só use em telas atrás de RotaProtegida. */
export function useLavaJatoId(): string {
  const { lavaJato } = useSessao()
  if (!lavaJato) throw new Error('Lava-jato não carregado.')
  return lavaJato.id
}
