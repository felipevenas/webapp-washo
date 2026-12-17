/** Washô — API de efeitos (window.Washo). Os componentes são classes CSS com prefixo `ws-` em bundle.css. */
interface WashoAPI {
  /** Liga o ripple de água em todo elemento com [data-ripple] dentro de root (padrão: document). */
  ripple(root?: ParentNode): void;
  /** Ativa o indicador deslizante de um .ws-seg ou .ws-tabs. Dispara o evento 'ws-change' (detail = data-v ou texto). Devolve a função que reposiciona. */
  slider(group: HTMLElement): () => void;
  /** Normaliza uma placa (ABC1234 ou ABC1D23). */
  plate(value: string): { value: string; valid: boolean; mercosul: boolean };
  /** Máscara de telefone BR: (71) 99999-0000. */
  phone(value: string): string;
  /** Troca o tema da página. */
  setTheme(theme: 'light' | 'dark'): void;
  /** MediaQueryList de prefers-reduced-motion. */
  reducedMotion: MediaQueryList;
}
declare const Washo: WashoAPI;
