import { describe, expect, it } from 'vitest'
import {
  FAIXA_PADRAO,
  agruparPorDia,
  diasDaSemana,
  distribuirEmRaias,
  faixaDeHoras,
  horasDaFaixa,
  posicaoDoAgora,
  posicaoNaGrade,
  rotuloDaHora,
  rotuloDaSemana,
} from './grade'

const segunda = new Date(2026, 11, 14)
const em = (dia: number, hora: number, minuto = 0) =>
  new Date(2026, 11, dia, hora, minuto).toISOString()

describe('posicaoNaGrade', () => {
  it('1 h ocupa 56 px menos o respiro', () => {
    expect(posicaoNaGrade(new Date(2026, 11, 14, 9, 0), 60, 7)).toEqual({
      linha: 2,
      topo: 4,
      altura: 48,
    })
  })
  it('desloca pelos minutos e escala pela duração', () => {
    expect(posicaoNaGrade(new Date(2026, 11, 14, 8, 30), 120, 7)).toEqual({
      linha: 1,
      topo: 32,
      altura: 104,
    })
  })
  it('serviço curto mantém altura mínima legível', () => {
    expect(posicaoNaGrade(new Date(2026, 11, 14, 8, 0), 10, 7).altura).toBe(24)
  })
})

describe('faixaDeHoras', () => {
  it('usa a faixa padrão sem agendamentos', () => {
    expect(faixaDeHoras([])).toEqual(FAIXA_PADRAO)
  })
  it('estica para caber agendamentos cedo e tarde', () => {
    const itens = [
      { id: 'a', inicio: em(14, 6, 30), duracao_minutos: 30 },
      { id: 'b', inicio: em(15, 20, 0), duracao_minutos: 90 },
    ]
    expect(faixaDeHoras(itens)).toEqual({ horaInicial: 6, horaFinal: 21 })
  })
  it('término em hora cheia não cria linha extra', () => {
    expect(faixaDeHoras([{ id: 'a', inicio: em(14, 19, 0), duracao_minutos: 60 }]).horaFinal).toBe(
      19,
    )
  })
  it('lista as horas da faixa', () => {
    expect(horasDaFaixa({ horaInicial: 8, horaFinal: 10 })).toEqual([8, 9, 10])
  })
})

describe('posicaoDoAgora', () => {
  it('posiciona dentro da hora atual', () => {
    expect(posicaoDoAgora(new Date(2026, 11, 14, 9, 30), FAIXA_PADRAO)).toEqual({
      linha: 2,
      topo: 28,
    })
  })
  it('some fora da faixa exibida', () => {
    expect(posicaoDoAgora(new Date(2026, 11, 14, 23, 0), FAIXA_PADRAO)).toBeNull()
  })
})

describe('diasDaSemana e agruparPorDia', () => {
  it('gera 7 dias a partir da segunda', () => {
    const dias = diasDaSemana(segunda)
    expect(dias).toHaveLength(7)
    expect(dias[6]!.getDate()).toBe(20)
  })
  it('agrupa por dia e ordena por horário', () => {
    const itens = [
      { id: 'b', inicio: em(15, 10) },
      { id: 'a', inicio: em(15, 8) },
      { id: 'c', inicio: em(20, 23, 59) },
      { id: 'fora', inicio: em(21, 0) },
    ]
    const grupos = agruparPorDia(itens, segunda)
    expect(grupos[1]!.map((i) => i.id)).toEqual(['a', 'b'])
    expect(grupos[6]!.map((i) => i.id)).toEqual(['c'])
    expect(grupos.flat().some((i) => i.id === 'fora')).toBe(false)
  })
})

describe('rótulos', () => {
  it('semana no mesmo mês e virando o mês', () => {
    expect(rotuloDaSemana(segunda)).toBe('14 – 20 dez')
    expect(rotuloDaSemana(new Date(2026, 11, 28))).toBe('28 dez – 3 jan')
  })
  it('hora da linha com dois dígitos', () => {
    expect(rotuloDaHora(7)).toBe('07:00')
  })
})

describe('distribuirEmRaias', () => {
  it('bloco sozinho ocupa a coluna inteira', () => {
    expect(
      distribuirEmRaias([{ id: 'a', inicio: em(14, 8), duracao_minutos: 60 }]).get('a'),
    ).toEqual({ indice: 0, total: 1 })
  })
  it('sobrepostos dividem a largura; sequenciais não', () => {
    const raias = distribuirEmRaias([
      { id: 'a', inicio: em(14, 8), duracao_minutos: 120 },
      { id: 'b', inicio: em(14, 8, 30), duracao_minutos: 30 },
      { id: 'c', inicio: em(14, 9), duracao_minutos: 60 },
      { id: 'd', inicio: em(14, 11), duracao_minutos: 60 },
    ])
    expect(raias.get('a')).toEqual({ indice: 0, total: 2 })
    expect(raias.get('b')).toEqual({ indice: 1, total: 2 })
    // c começa quando b termina: reaproveita a raia 1.
    expect(raias.get('c')).toEqual({ indice: 1, total: 2 })
    expect(raias.get('d')).toEqual({ indice: 0, total: 1 })
  })
})
