import { describe, expect, it } from 'vitest'
import { podeCancelar, proximoStatus, rotuloDaAcao } from './status'

describe('proximoStatus', () => {
  it('avança um passo por vez até pronto', () => {
    expect(proximoStatus('aguardando')).toBe('em_lavagem')
    expect(proximoStatus('em_lavagem')).toBe('finalizacao')
    expect(proximoStatus('finalizacao')).toBe('pronto')
  })
  it('não avança depois de pronto nem de cancelado', () => {
    expect(proximoStatus('pronto')).toBeNull()
    expect(proximoStatus('cancelado')).toBeNull()
  })
})

describe('rotuloDaAcao', () => {
  it('nomeia a ação primária de cada passo', () => {
    expect(rotuloDaAcao('aguardando')).toBe('Iniciar')
    expect(rotuloDaAcao('em_lavagem')).toBe('Finalizar')
    expect(rotuloDaAcao('finalizacao')).toBe('Concluir')
    expect(rotuloDaAcao('pronto')).toBeNull()
  })
})

describe('podeCancelar', () => {
  it('só cancela o que não terminou', () => {
    expect(podeCancelar('aguardando')).toBe(true)
    expect(podeCancelar('finalizacao')).toBe(true)
    expect(podeCancelar('pronto')).toBe(false)
    expect(podeCancelar('cancelado')).toBe(false)
  })
})
