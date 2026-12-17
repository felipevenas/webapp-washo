const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** 128000 → "R$ 1.280,00" (o espaço vira espaço comum, como no Design System). */
export function formatarCentavos(centavos: number): string {
  return formatador.format(centavos / 100).replace(/\u00a0/g, ' ')
}

/** "1.280,50" | "1280.5" | "R$ 80" → centavos inteiros. Devolve null se não for número. */
export function paraCentavos(texto: string): number | null {
  const limpo = texto.replace(/[^\d,.-]/g, '').trim()
  if (!limpo) return null
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo
  const valor = Number(normalizado)
  return Number.isFinite(valor) ? Math.round(valor * 100) : null
}

/** 128000 → "1.280,00", para preencher campos de edição. */
export function centavosParaTexto(centavos: number): string {
  return (centavos / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
