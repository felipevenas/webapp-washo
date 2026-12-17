import { describe, expect, it } from 'vitest'
import {
  boxParaFormulario,
  esquemaBox,
  esquemaDadosLavaJato,
  esquemaExpediente,
  esquemaExpedientes,
  lavaJatoParaBanco,
  linkPublicoDeAgendamento,
  nomeDoDiaSemana,
} from '@/features/configuracoes/domain/configuracao'

describe('configuração do lava-jato', () => {
  it('aceita dados válidos e normaliza slug/telefone vazio', () => {
    const dados = esquemaDadosLavaJato.parse({
      nome: '  Lava Jato Centro ',
      telefone: ' ',
      cidade: 'Recife',
      slug: ' Lava-Jato-Centro ',
      intervalo_agenda_minutos: '30',
    })
    expect(dados.slug).toBe('lava-jato-centro')
    expect(lavaJatoParaBanco(dados)).toEqual({
      nome: 'Lava Jato Centro',
      telefone: null,
      cidade: 'Recife',
      slug: 'lava-jato-centro',
      intervalo_agenda_minutos: 30,
    })
  })

  it('rejeita slug com caractere inválido e intervalo fora da faixa', () => {
    expect(
      esquemaDadosLavaJato.safeParse({
        nome: 'Lava',
        telefone: '',
        cidade: '',
        slug: 'Lava Jato!',
        intervalo_agenda_minutos: '10',
      }).success,
    ).toBe(false)
  })

  it('valida horário do expediente e exige pelo menos um dia ativo', () => {
    const fechado = esquemaExpediente.safeParse({
      dia_semana: 1,
      aberto: '18:00',
      fechado: '08:00',
      ativo: true,
    })
    expect(fechado.success).toBe(false)
    const dias = Array.from({ length: 7 }, (_, dia) => ({
      dia_semana: dia,
      aberto: '08:00',
      fechado: '18:00',
      ativo: false,
    }))
    expect(esquemaExpedientes.safeParse(dias).success).toBe(false)
  })

  it('converte box (entrada em texto) e valida ordem', () => {
    const box = esquemaBox.parse({ nome: ' Box 5 ', ordem: '5', ativo: true })
    expect(box).toEqual({ nome: 'Box 5', ordem: 5, ativo: true })
    expect(esquemaBox.safeParse({ nome: 'Box', ordem: 'x', ativo: true }).success).toBe(false)
    expect(
      boxParaFormulario({
        id: 'b1',
        lava_jato_id: 'l1',
        nome: 'Box 1',
        ordem: 1,
        ativo: true,
        criado_em: '',
        atualizado_em: '',
      }),
    ).toEqual({ nome: 'Box 1', ordem: '1', ativo: true })
    expect(nomeDoDiaSemana(1)).toBe('Segunda')
    expect(linkPublicoDeAgendamento('lava-centro')).toBe('/agendar/lava-centro')
  })
})
