import { normalizarPlaca } from '@/shared/utils/placa'

export const MINIMO_DE_CARACTERES = 2

export interface ResultadoCliente {
  tipo: 'cliente'
  id: string
  nome: string
  telefone: string | null
}

export interface ResultadoVeiculo {
  tipo: 'veiculo'
  id: string
  clienteId: string
  placa: string
  modelo: string
  clienteNome: string
}

export type ResultadoBusca = ResultadoCliente | ResultadoVeiculo

export interface TermosDeBusca {
  texto: string
  /** Placa parcial normalizada (ex.: "bra-2e" → "BRA2E"), quando o termo pode ser placa. */
  placa: string | null
  /** Só dígitos, quando dá para buscar por telefone. */
  digitos: string | null
}

/** Decide por quais campos buscar a partir do que foi digitado. */
export function termosDeBusca(entrada: string): TermosDeBusca | null {
  const texto = entrada.trim()
  if (texto.length < MINIMO_DE_CARACTERES) return null
  const placa = normalizarPlaca(texto).value
  const digitos = texto.replace(/\D/g, '')
  return {
    texto,
    placa: placa.length >= MINIMO_DE_CARACTERES && /^[A-Za-z0-9\s-]+$/.test(texto) ? placa : null,
    digitos: digitos.length >= 3 ? digitos : null,
  }
}

/** Para onde levar o usuário ao escolher um resultado: a gaveta do cliente. */
export function destinoDoResultado(r: ResultadoBusca): string {
  const id = r.tipo === 'cliente' ? r.id : r.clienteId
  return `/clientes?abrir=${encodeURIComponent(id)}`
}
