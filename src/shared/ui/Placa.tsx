/** Chip de placa Mercosul (`ws-plate`): sempre mono, maiúsculo, fundo branco. Não é botão. */
export function Placa({ valor }: { valor: string }) {
  return (
    <span className="ws-plate" aria-label={`Placa ${valor}`}>
      <span className="ws-plate__band" aria-hidden="true">
        BRASIL
      </span>
      <span className="ws-plate__num" aria-hidden="true">
        {valor || '•••••••'}
      </span>
    </span>
  )
}

/** Placa em linha de tabela/texto: estilo `plate` sem o chip. */
export function PlacaTexto({ valor }: { valor: string }) {
  return <span className="t-plate">{valor}</span>
}
