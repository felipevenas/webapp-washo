import { useState } from 'react'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { Interruptor } from '@/shared/ui/Interruptor'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import type { ExpedienteRow } from '@/shared/api/database.types'
import {
  DIAS_DA_SEMANA,
  esquemaExpedientes,
  expedienteParaFormulario,
  type DadosExpediente,
} from '@/features/configuracoes/domain/configuracao'
import {
  useExpedientes,
  useSalvarExpedientes,
} from '@/features/configuracoes/hooks/useConfiguracoes'

function montarDias(linhas: ExpedienteRow[]): DadosExpediente[] {
  const porDia = new Map(linhas.map((l) => [l.dia_semana, expedienteParaFormulario(l)]))
  return DIAS_DA_SEMANA.map(
    (dia) =>
      porDia.get(dia.valor) ?? {
        dia_semana: dia.valor,
        aberto: '08:00',
        fechado: '18:00',
        ativo: false,
      },
  )
}

function FormularioExpediente({ linhas }: { linhas: ExpedienteRow[] }) {
  const [dias, setDias] = useState<DadosExpediente[]>(() => montarDias(linhas))
  const [erros, setErros] = useState<Record<number, string>>({})
  const [erroGeral, setErroGeral] = useState<string | null>(null)
  const salvar = useSalvarExpedientes()
  const toast = useToast()

  function mudar(dia: number, parcial: Partial<DadosExpediente>) {
    setDias((atual) =>
      atual.map((d) => (d.dia_semana === dia ? { ...d, ...parcial } : d)),
    )
  }

  function enviar() {
    const resultado = esquemaExpedientes.safeParse(dias)
    if (!resultado.success) {
      const porDia: Record<number, string> = {}
      let geral: string | null = null
      for (const problema of resultado.error.issues) {
        const indice = problema.path[0]
        const dia = typeof indice === 'number' ? dias[indice]?.dia_semana : undefined
        if (dia !== undefined) porDia[dia] = problema.message
        else geral = problema.message
      }
      setErros(porDia)
      setErroGeral(geral)
      return
    }
    setErros({})
    setErroGeral(null)
    salvar.mutate(resultado.data, {
      onSuccess: () => toast.sucesso('Expediente atualizado'),
      onError: (e) => toast.erro('Não foi possível salvar', mensagemDeErro(e)),
    })
  }

  return (
    <div className="app-form">
      <p className="ws-muted app-sem-margem">
        Dias e horários em que o lava-jato recebe agendamentos pelo portal e na agenda.
      </p>
      {erroGeral && (
        <p className="ws-help ws-help--error" role="alert">
          {erroGeral}
        </p>
      )}
      <div className="app-expediente">
        {dias.map((dia) => (
          <div key={dia.dia_semana} className="app-expediente__dia">
            <Interruptor
              rotulo={DIAS_DA_SEMANA[dia.dia_semana]?.rotulo ?? 'Dia'}
              ajuda={dia.ativo ? 'Aberto' : 'Fechado'}
              ativo={dia.ativo}
              aoMudar={(ativo) => mudar(dia.dia_semana, { ativo })}
            />
            <div className="app-expediente__horas">
              <CampoTexto
                rotulo="Abre"
                type="time"
                value={dia.aberto}
                disabled={!dia.ativo}
                erro={erros[dia.dia_semana]}
                onChange={(e) => mudar(dia.dia_semana, { aberto: e.target.value })}
              />
              <CampoTexto
                rotulo="Fecha"
                type="time"
                value={dia.fechado}
                disabled={!dia.ativo}
                onChange={(e) => mudar(dia.dia_semana, { fechado: e.target.value })}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="app-form__acoes">
        <Botao variante="primario" carregando={salvar.isPending} onClick={enviar}>
          Salvar expediente
        </Botao>
      </div>
    </div>
  )
}

export function SecaoExpediente() {
  const { data, isPending, isError, error, refetch } = useExpedientes()
  if (isPending) return <EsqueletoDeLista rotulo="Carregando expediente" linhas={5} />
  if (isError) {
    return (
      <EstadoVazio
        erro
        titulo="Não foi possível carregar o expediente"
        texto={mensagemDeErro(error)}
        acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
      />
    )
  }
  return <FormularioExpediente linhas={data ?? []} />
}
