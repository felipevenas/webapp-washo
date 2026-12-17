import { useTema } from '@/shared/contexts/TemaContext'
import { Icone } from '@/shared/ui/Icone'

/** Alternador de tema: um botão de ícone. Mostra o sol no claro e a lua no escuro; clicar troca. */
export function AlternadorTema() {
  const { tema, alternar } = useTema()
  const escuro = tema === 'dark'
  const acao = escuro ? 'Usar tema claro' : 'Usar tema escuro'
  return (
    <button
      type="button"
      className="ws-theme-toggle"
      aria-label={acao}
      title={acao}
      onClick={alternar}
    >
      <Icone key={tema} nome={escuro ? 'lua' : 'sol'} />
    </button>
  )
}
