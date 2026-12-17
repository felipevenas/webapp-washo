/**
 * Ponte tipada para os efeitos do Design System (`bundle.js` → `window.Washo`).
 * O bundle é carregado uma vez em main.tsx; estas funções só delegam.
 */
import './bundle.js'

interface WashoAPI {
  ripple(root?: ParentNode): void
  slider(group: HTMLElement): () => void
  plate(value: string): { value: string; valid: boolean; mercosul: boolean }
  phone(value: string): string
  setTheme(theme: 'light' | 'dark'): void
  reducedMotion: MediaQueryList
}

declare global {
  interface Window {
    Washo: WashoAPI
  }
}

let rippleLigado = false

/** Liga o ripple de água em todo `[data-ripple]` da página (uma vez só). */
export function ligarRipple(): void {
  if (rippleLigado || typeof window === 'undefined' || !window.Washo) return
  window.Washo.ripple(document)
  rippleLigado = true
}

export function aplicarTema(tema: 'light' | 'dark'): void {
  if (window.Washo) window.Washo.setTheme(tema)
  else document.documentElement.setAttribute('data-theme', tema)
}
