import type { ReactNode, SVGProps } from 'react'
import { cn } from '@/shared/utils/cn'

/**
 * Ícones do Design System: traço de 1,8 px, grade de 24 px, cantos arredondados e cor
 * por `currentColor`. Os nomes em português são o vocabulário do app; trocar um ícone é
 * trocar só esta tabela.
 */
const ICONES = {
  mais: <path d="M12 5v14M5 12h14" />,
  fechar: <path d="M6 6l12 12M18 6L6 18" />,
  buscar: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" />
    </>
  ),
  calendario: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M9 3v4M15 3v4" />
    </>
  ),
  pessoas: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.6M17.5 19a5 5 0 0 0-2-4" />
    </>
  ),
  pessoa: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </>
  ),
  caixa: (
    <>
      <path d="M4 8l8-4 8 4-8 4-8-4zM4 8v8l8 4 8-4V8M12 12v8" />
    </>
  ),
  brilho: (
    <>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" />
    </>
  ),
  engrenagem: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" />
    </>
  ),
  carro: (
    <>
      <path d="M4 15l1.6-4.8A2 2 0 0 1 7.5 9h9a2 2 0 0 1 1.9 1.2L20 15v3H4z" />
      <path d="M7 18v1.5M17 18v1.5M7.5 13.5h.01M16.5 13.5h.01" />
    </>
  ),
  gota: <path d="M12 3c3.5 4.2 6 7.6 6 10.6a6 6 0 0 1-12 0C6 10.6 8.5 7.2 12 3z" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alerta: (
    <>
      <path d="M12 4l9 16H3z" />
      <path d="M12 10v4M12 17h.01" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  editar: (
    <>
      <path d="M4 20h4l10.5-10.5-4-4L4 16z" />
      <path d="M13.5 5.5l4 4" />
    </>
  ),
  lixeira: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5" />
    </>
  ),
  copiar: (
    <>
      <rect x="8" y="8" width="11" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1" />
    </>
  ),
  sair: (
    <>
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M15 8l4 4-4 4M19 12H9" />
    </>
  ),
  relogio: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  setaEsquerda: <path d="M14 6l-6 6 6 6" />,
  setaDireita: <path d="M10 6l6 6-6 6" />,
  setaBaixo: <path d="M6 10l6 6 6-6" />,
  sol: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  lua: <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  maisOpcoes: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  sino: (
    <>
      <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2H4.5z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </>
  ),
  cracha: (
    <>
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <circle cx="12" cy="10" r="2.5" />
      <path d="M8.5 17a3.5 3.5 0 0 1 7 0" />
    </>
  ),
  painel: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  dinheiro: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18M16 14.5h2" />
    </>
  ),
  tendencia: <path d="M4 16l5-5 4 4 7-7M15 8h5v5" />,
  ondas: <path d="M3 9c2 0 2-2 4.5-2S10 9 12 9s2-2 4.5-2S19 9 21 9M3 15c2 0 2-2 4.5-2S10 15 12 15s2-2 4.5-2S19 15 21 15" />,
  tabela: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M4 10h16M4 14h16M10 5v14" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5z" />
      <path d="M9 8.5c.4 2.6 2 4.2 4.5 5l1.2-1.3 1.8.8-.4 1.8c-3.8.4-7.2-3-7.1-6.3z" />
    </>
  ),
  convidar: (
    <>
      <circle cx="10" cy="8" r="3.2" />
      <path d="M3.5 19a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6" />
    </>
  ),
  chave: (
    <>
      <circle cx="8" cy="12" r="3.5" />
      <path d="M11.5 12H21M17 12v3M20 12v2" />
    </>
  ),
  bloquear: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M6 6l12 12" />
    </>
  ),
  prancheta: (
    <>
      <rect x="5.5" y="4.5" width="13" height="16" rx="2" />
      <path d="M9 4.5h6v3H9zM9 13l2 2 4-4" />
    </>
  ),
  carteira: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18M16 14.5h2" />
    </>
  ),
  camera: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7l1.5-3h5L16 7" />
      <circle cx="12" cy="13.5" r="3.5" />
    </>
  ),
  pneu: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 4v5M12 15v5M4 12h5M15 12h5" />
    </>
  ),
  paraBrisa: (
    <>
      <path d="M4 17l2-8h12l2 8z" />
      <path d="M8 13h8" />
    </>
  ),
  sacola: (
    <>
      <path d="M6 8h12l-1 12H7z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </>
  ),
  pincel: (
    <>
      <path d="M14 4l6 6-7 7-6-6z" />
      <path d="M7 11l-3 9 9-3" />
    </>
  ),
  vidro: (
    <>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M7 9l3-3M10 15l5-5" />
    </>
  ),
  caixaRegistradora: (
    <>
      <rect x="3" y="7" width="18" height="12" rx="2" />
      <path d="M7 7V5h10v2M7 12h10M7 15h4" />
    </>
  ),
  estoque: (
    <>
      <path d="M4 8l8-4 8 4-8 4-8-4zM4 8v8l8 4 8-4V8M12 12v8" />
    </>
  ),
} as const satisfies Record<string, ReactNode>

export type NomeIcone = keyof typeof ICONES

interface IconeProps extends Pick<SVGProps<SVGSVGElement>, 'className' | 'style'> {
  nome: NomeIcone
  pequeno?: boolean
  /** Ícone sozinho precisa de rótulo; ao lado de texto fica oculto do leitor de tela. */
  rotulo?: string
}

export function Icone({ nome, pequeno, rotulo, className, style }: IconeProps) {
  return (
    <svg
      className={cn('ws-icon', pequeno && 'ws-icon--sm', className)}
      style={style}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={rotulo ? 'img' : undefined}
      aria-label={rotulo}
      aria-hidden={rotulo ? undefined : true}
      focusable="false"
    >
      {ICONES[nome]}
    </svg>
  )
}
