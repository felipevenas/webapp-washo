const BARRA = '\\'

/**
 * Escapa o texto digitado para virar um padrão ILIKE literal: `%` e `_` deixam de ser curinga.
 * O resultado já vem envolvido em `%…%` (contém).
 */
export function padraoContem(texto: string): string {
  return `%${texto.replace(/[\\%_]/g, (caractere) => BARRA + caractere)}%`
}

/**
 * Monta um filtro `coluna.ilike."padrão"` seguro para `.or()` do PostgREST: vírgula, ponto e
 * parênteses dentro das aspas não quebram a sintaxe do filtro.
 */
export function filtroIlikeContem(coluna: string, texto: string): string {
  const valor = padraoContem(texto).replace(/[\\"]/g, (caractere) => BARRA + caractere)
  return `${coluna}.ilike."${valor}"`
}
