const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const doisDigitos = (n: number) => String(n).padStart(2, '0')

/** "15 dez" */
export const formatarDiaMes = (d: Date) => `${d.getDate()} ${MESES[d.getMonth()]}`
/** "09:40" */
export const formatarHora = (d: Date) =>
  `${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`
/** "Ter" */
export const nomeDoDia = (d: Date) => DIAS[d.getDay()] ?? ''
/** "50 min" | "1 h 30 min" */
export function formatarDuracao(minutos: number): string {
  const h = Math.floor(minutos / 60)
  const m = minutos % 60
  if (!h) return `${m} min`
  return m ? `${h} h ${m} min` : `${h} h`
}

export function mesmoDia(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function inicioDoDia(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

/** Segunda-feira da semana de `d`, à meia-noite. */
export function inicioDaSemana(d: Date): Date {
  const dia = inicioDoDia(d)
  const deslocamento = (dia.getDay() + 6) % 7
  dia.setDate(dia.getDate() - deslocamento)
  return dia
}

export function somarDias(d: Date, dias: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + dias)
  return r
}

/** Valor para <input type="datetime-local"> no fuso do navegador. */
export function paraInputDataHora(d: Date): string {
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}T${formatarHora(d)}`
}
