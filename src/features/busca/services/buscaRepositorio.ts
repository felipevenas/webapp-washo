import { supabase } from '@/shared/api/supabaseClient'
import { traduzirErroSupabase } from '@/shared/api/erros'
import { filtroIlikeContem } from '@/shared/utils/postgrest'
import type { ResultadoBusca, TermosDeBusca } from '@/features/busca/domain/busca'

export interface BuscaRepositorio {
  buscar(lavaJatoId: string, termos: TermosDeBusca): Promise<ResultadoBusca[]>
}

const LIMITE_POR_TIPO = 5

export const buscaSupabase: BuscaRepositorio = {
  async buscar(lavaJatoId, termos) {
    const filtrosCliente = [filtroIlikeContem('nome', termos.texto)]
    if (termos.digitos) filtrosCliente.push(filtroIlikeContem('telefone', termos.digitos))

    const filtrosVeiculo = [filtroIlikeContem('modelo', termos.texto)]
    if (termos.placa) filtrosVeiculo.push(filtroIlikeContem('placa', termos.placa))

    // Só o necessário para a lista de resultados (minimização de dados pessoais).
    const [clientes, veiculos] = await Promise.all([
      supabase
        .from('clientes')
        .select('id, nome, telefone')
        .eq('lava_jato_id', lavaJatoId)
        .or(filtrosCliente.join(','))
        .order('nome')
        .limit(LIMITE_POR_TIPO),
      supabase
        .from('veiculos')
        .select('id, placa, modelo, cliente_id, cliente:clientes(nome)')
        .eq('lava_jato_id', lavaJatoId)
        .or(filtrosVeiculo.join(','))
        .order('placa')
        .limit(LIMITE_POR_TIPO),
    ])
    if (clientes.error) throw traduzirErroSupabase(clientes.error)
    if (veiculos.error) throw traduzirErroSupabase(veiculos.error)

    return [
      ...(clientes.data ?? []).map((c) => ({
        tipo: 'cliente' as const,
        id: c.id,
        nome: c.nome,
        telefone: c.telefone,
      })),
      ...(veiculos.data ?? []).map((v) => ({
        tipo: 'veiculo' as const,
        id: v.id,
        clienteId: v.cliente_id,
        placa: v.placa,
        modelo: v.modelo,
        clienteNome: (v.cliente as { nome: string } | null)?.nome ?? '',
      })),
    ]
  },
}
