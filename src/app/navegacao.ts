import type { NomeIcone } from '@/shared/ui/Icone'

export interface ItemDeNavegacao {
  rota: string
  rotulo: string
  icone: NomeIcone
  /** Só o dono vê (faturamento, catálogo e equipe). */
  soDono?: boolean
}

/** Módulos do MVP, na ordem do Design System. Fonte única da sidebar e das migalhas. */
export const ITENS_DE_NAVEGACAO: ItemDeNavegacao[] = [
  { rota: '/visao-geral', rotulo: 'Visão geral', icone: 'painel', soDono: true },
  { rota: '/agenda', rotulo: 'Agenda', icone: 'calendario' },
  { rota: '/clientes', rotulo: 'Clientes', icone: 'pessoas' },
  { rota: '/servicos', rotulo: 'Serviços', icone: 'brilho', soDono: true },
  { rota: '/equipe', rotulo: 'Equipe', icone: 'cracha', soDono: true },
]

export function itemDaRota(caminho: string): ItemDeNavegacao | undefined {
  return ITENS_DE_NAVEGACAO.find((i) => caminho === i.rota || caminho.startsWith(`${i.rota}/`))
}

export function itensDoPapel(ehDono: boolean): ItemDeNavegacao[] {
  return ITENS_DE_NAVEGACAO.filter((i) => ehDono || !i.soDono)
}
