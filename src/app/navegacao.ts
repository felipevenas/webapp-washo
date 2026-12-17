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
  { rota: '/operacao', rotulo: 'Operação', icone: 'ondas' },
  { rota: '/agenda', rotulo: 'Agenda', icone: 'calendario' },
  { rota: '/check-in', rotulo: 'Check-in', icone: 'prancheta' },
  { rota: '/clientes', rotulo: 'Clientes', icone: 'pessoas' },
  { rota: '/financeiro', rotulo: 'Financeiro', icone: 'carteira', soDono: true },
  { rota: '/estoque', rotulo: 'Estoque', icone: 'estoque', soDono: true },
  { rota: '/equipe', rotulo: 'Equipe', icone: 'cracha', soDono: true },
  { rota: '/configuracoes', rotulo: 'Configurações', icone: 'engrenagem', soDono: true },
]

export function itemDaRota(caminho: string): ItemDeNavegacao | undefined {
  return ITENS_DE_NAVEGACAO.find((i) => caminho === i.rota || caminho.startsWith(`${i.rota}/`))
}

export function itensDoPapel(ehDono: boolean): ItemDeNavegacao[] {
  return ITENS_DE_NAVEGACAO.filter((i) => ehDono || !i.soDono)
}
