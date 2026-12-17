import { describe, expect, it } from 'vitest'
import {
  caminhoDaFoto,
  encontrarPendentePorPlaca,
  extensaoDaImagem,
  itensParaRpc,
  validarArquivoImagem,
  validarCheckin,
  type PendenteCheckin,
} from '@/features/checkin/domain/checkin'

const pendente: PendenteCheckin = {
  id: 'ag1',
  inicio: '2026-12-17T12:00:00.000Z',
  cliente_nome: 'Maria',
  veiculo_placa: 'ABC1D23',
  veiculo_modelo: 'Civic',
  veiculo_cor: 'prata',
  servico_nome: 'Lavagem completa',
}

describe('check-in', () => {
  it('encontra pendente pela placa normalizada', () => {
    expect(encontrarPendentePorPlaca([pendente], 'abc-1d23')?.id).toBe('ag1')
    expect(encontrarPendentePorPlaca([pendente], 'XYZ9Z99')).toBeUndefined()
  })

  it('exige todos os itens, observação e foto na avaria e fotos de entrada', () => {
    const incompleto = validarCheckin({
      respostas: { pintura: 'ok', vidros: 'ok', rodas: 'ok' },
      observacoes: {},
      fotosEntradaQuantidade: 1,
      fotosAvaria: {},
    })
    expect(incompleto.valido).toBe(false)
    expect(incompleto.faltando).toEqual(['objetos'])

    const avariaSemFoto = validarCheckin({
      respostas: { pintura: 'avaria', vidros: 'ok', rodas: 'na', objetos: 'na' },
      observacoes: { pintura: 'Risco na porta' },
      fotosEntradaQuantidade: 1,
      fotosAvaria: {},
    })
    expect(avariaSemFoto.valido).toBe(false)
    expect(avariaSemFoto.erros.pintura).toMatch(/foto/i)

    const valido = validarCheckin({
      respostas: { pintura: 'avaria', vidros: 'ok', rodas: 'na', objetos: 'na' },
      observacoes: { pintura: 'Risco na porta' },
      fotosEntradaQuantidade: 2,
      fotosAvaria: { pintura: true },
    })
    expect(valido.valido).toBe(true)
    expect(
      itensParaRpc(
        { pintura: 'avaria', vidros: 'ok', rodas: 'na', objetos: 'na' },
        { pintura: 'Risco na porta' },
      ),
    ).toEqual([
      { tipo: 'pintura', estado: 'avaria', observacao: 'Risco na porta' },
      { tipo: 'vidros', estado: 'ok', observacao: null },
      { tipo: 'rodas', estado: 'na', observacao: null },
      { tipo: 'objetos', estado: 'na', observacao: null },
    ])
  })

  it('valida imagem e monta caminho do bucket', () => {
    expect(extensaoDaImagem('image/png')).toBe('png')
    expect(extensaoDaImagem('application/pdf')).toBeNull()
    expect(validarArquivoImagem({ type: 'image/jpeg', size: 1024 })).toBeNull()
    expect(validarArquivoImagem({ type: 'image/jpeg', size: 6 * 1024 * 1024 })).toMatch(/5 MB/)
    expect(caminhoDaFoto('lj1', 'ag1', 'abc', 'jpg')).toBe('lj1/ag1/abc.jpg')
  })
})
