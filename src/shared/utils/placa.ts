export interface PlacaNormalizada {
  value: string
  valid: boolean
  mercosul: boolean
}

/** Mesma regra de `Washo.plate`: ABC1234 (antiga) ou ABC1D23 (Mercosul). Pura, testável. */
export function normalizarPlaca(valor: string): PlacaNormalizada {
  const v = String(valor ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 7)
  const valid = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(v)
  return { value: v, valid, mercosul: valid && /[A-Z]/.test(v.charAt(4)) }
}
