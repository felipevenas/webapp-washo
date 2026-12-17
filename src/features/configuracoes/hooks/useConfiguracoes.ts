import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CHAVE_LAVA_JATO, useLavaJatoId, useSessao } from '@/shared/contexts/SessaoContext'
import {
  configuracoesSupabase,
  type ConfiguracoesRepositorio,
} from '@/features/configuracoes/services/configuracoesRepositorio'
import type {
  DadosBox,
  DadosExpediente,
  DadosLavaJato,
} from '@/features/configuracoes/domain/configuracao'

const repositorio: ConfiguracoesRepositorio = configuracoesSupabase

const chave = (lavaJatoId: string, ...partes: string[]) => [
  'configuracoes',
  lavaJatoId,
  ...partes,
]

function useInvalidarConfiguracoes() {
  const queryClient = useQueryClient()
  const lavaJatoId = useLavaJatoId()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['configuracoes', lavaJatoId] })
    void queryClient.invalidateQueries({ queryKey: CHAVE_LAVA_JATO })
  }
}

export function useLavaJatoConfig() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave(lavaJatoId, 'lava-jato'),
    queryFn: () => repositorio.obterLavaJato(lavaJatoId),
  })
}

export function useSalvarLavaJato() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarConfiguracoes()
  return useMutation({
    mutationFn: (dados: DadosLavaJato) => repositorio.atualizarLavaJato(lavaJatoId, dados),
    onSuccess: invalidar,
  })
}

export function useExpedientes() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave(lavaJatoId, 'expedientes'),
    queryFn: () => repositorio.listarExpedientes(lavaJatoId),
  })
}

export function useSalvarExpedientes() {
  const lavaJatoId = useLavaJatoId()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dados: DadosExpediente[]) => repositorio.salvarExpedientes(lavaJatoId, dados),
    onSuccess: (linhas) => {
      queryClient.setQueryData(chave(lavaJatoId, 'expedientes'), linhas)
    },
  })
}

export function useBoxes() {
  const lavaJatoId = useLavaJatoId()
  return useQuery({
    queryKey: chave(lavaJatoId, 'boxes'),
    queryFn: () => repositorio.listarBoxes(lavaJatoId),
  })
}

export function useSalvarBox() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarConfiguracoes()
  return useMutation({
    mutationFn: ({ id, dados }: { id?: string; dados: DadosBox }) =>
      id
        ? repositorio.atualizarBox(lavaJatoId, id, dados)
        : repositorio.criarBox(lavaJatoId, dados),
    onSuccess: invalidar,
  })
}

export function useExcluirBox() {
  const lavaJatoId = useLavaJatoId()
  const invalidar = useInvalidarConfiguracoes()
  return useMutation({
    mutationFn: (id: string) => repositorio.excluirBox(lavaJatoId, id),
    onSuccess: invalidar,
  })
}

export function usePerfil() {
  const usuario = useSessao().usuario
  return useQuery({
    queryKey: ['perfil', usuario?.id],
    enabled: Boolean(usuario),
    queryFn: () => repositorio.obterPerfil(usuario!.id),
  })
}

export function useSalvarPerfil() {
  const usuario = useSessao().usuario
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (nome: string) => repositorio.atualizarPerfil(usuario!.id, nome),
    onSuccess: (perfil) => {
      queryClient.setQueryData(['perfil', usuario?.id], perfil)
    },
  })
}
