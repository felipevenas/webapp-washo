import type { ReactNode } from 'react'
import { Logo } from '@/shared/ui/Logo'

/** Painel de marca das telas de autenticação, com ondas e bolhas do Design System. */
export function BannerDeAutenticacao({ titulo }: { titulo: ReactNode }) {
  return (
    <header className="app-auth-banner">
      <span className="app-auth-banner__bubble app-auth-banner__bubble--1" aria-hidden="true" />
      <span className="app-auth-banner__bubble app-auth-banner__bubble--2" aria-hidden="true" />
      <span className="app-auth-banner__bubble app-auth-banner__bubble--3" aria-hidden="true" />
      <span className="app-auth-banner__bubble app-auth-banner__bubble--4" aria-hidden="true" />
      <Logo sobreEscuro />
      <h1 className="app-auth-banner__title">{titulo}</h1>
      <svg
        className="app-auth-banner__wave app-auth-banner__wave--horizontal"
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 20 C60 4 130 4 200 20 S340 36 400 20 C460 4 530 4 600 20 S740 36 800 20 C860 4 930 4 1000 20 S1140 36 1200 20 V40 H0 Z" />
      </svg>
      <svg
        className="app-auth-banner__wave app-auth-banner__wave--vertical"
        viewBox="0 0 40 1200"
        aria-hidden="true"
      >
        <path d="M20 0 C4 60 4 130 20 200 S36 340 20 400 C4 460 4 530 20 600 S36 740 20 800 C4 860 4 930 20 1000 S36 1140 20 1200 H40 V0 Z" />
      </svg>
    </header>
  )
}
