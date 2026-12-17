/** O que a tela do convite pode mostrar antes do login. */
export type Convite =
  { valido: true; lavaJatoNome: string; funcionarioNome: string } | { valido: false }

export function lerConvite(json: unknown): Convite {
  const r = (json ?? {}) as Record<string, unknown>
  if (
    r.valido === true &&
    typeof r.lava_jato_nome === 'string' &&
    typeof r.funcionario_nome === 'string'
  ) {
    return { valido: true, lavaJatoNome: r.lava_jato_nome, funcionarioNome: r.funcionario_nome }
  }
  return { valido: false }
}
