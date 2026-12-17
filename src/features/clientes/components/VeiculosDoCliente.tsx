import { useEhDono } from '@/shared/contexts/SessaoContext'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { CampoPlaca } from '@/shared/ui/CampoPlaca'
import { Placa } from '@/shared/ui/Placa'
import { FoamLoader } from '@/shared/ui/Carregando'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import { esquemaVeiculo, type DadosVeiculo, type Veiculo } from '@/features/clientes/domain/cliente'
import {
  useExcluirVeiculo,
  useSalvarVeiculo,
  useVeiculosDoCliente,
} from '@/features/clientes/hooks/useVeiculos'

const VAZIO: DadosVeiculo = { placa: '', modelo: '', cor: '' }

function FormularioVeiculo({
  clienteId,
  veiculo,
  aoConcluir,
}: {
  clienteId: string
  veiculo?: Veiculo
  aoConcluir: () => void
}) {
  const salvar = useSalvarVeiculo(clienteId)
  const toast = useToast()
  const { register, control, handleSubmit, formState } = useForm<DadosVeiculo>({
    resolver: zodResolver(esquemaVeiculo),
    defaultValues: veiculo
      ? { placa: veiculo.placa, modelo: veiculo.modelo, cor: veiculo.cor ?? '' }
      : VAZIO,
  })
  const { errors } = formState

  // Formulário aninhado na gaveta: não usa <form> para não submeter o do cliente.
  const enviar = handleSubmit((dados) =>
    salvar.mutate(
      { id: veiculo?.id, dados },
      {
        onSuccess: () => {
          toast.sucesso(veiculo ? 'Veículo atualizado' : 'Veículo cadastrado')
          aoConcluir()
        },
        onError: (e) => toast.erro('Não foi possível salvar o veículo', mensagemDeErro(e)),
      },
    ),
  )

  return (
    <div className="ws-card app-form" style={{ padding: 'var(--space-4)' }}>
      <Controller
        control={control}
        name="placa"
        render={({ field }) => (
          <CampoPlaca
            rotulo="Placa"
            obrigatorio
            placeholder="ABC1D23"
            valor={field.value}
            aoMudar={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            erro={errors.placa?.message}
          />
        )}
      />
      <div className="app-form__grade">
        <CampoTexto
          rotulo="Modelo"
          obrigatorio
          placeholder="Ex.: Honda Civic"
          erro={errors.modelo?.message}
          {...register('modelo')}
        />
        <CampoTexto
          rotulo="Cor"
          placeholder="Ex.: Prata"
          erro={errors.cor?.message}
          {...register('cor')}
        />
      </div>
      <div className="app-cabecalho__acoes">
        <Botao pequeno onClick={aoConcluir}>
          Cancelar
        </Botao>
        <Botao
          pequeno
          variante="primario"
          carregando={salvar.isPending}
          onClick={() => void enviar()}
        >
          Salvar veículo
        </Botao>
      </div>
    </div>
  )
}

/** Veículos do cliente (1:N), editados dentro da gaveta do cliente. */
export function VeiculosDoCliente({ clienteId }: { clienteId: string }) {
  const { data: veiculos, isPending, isError } = useVeiculosDoCliente(clienteId)
  const excluir = useExcluirVeiculo(clienteId)
  const ehDono = useEhDono()
  const toast = useToast()
  const [editando, setEditando] = useState<Veiculo | 'novo' | null>(null)
  const [excluindo, setExcluindo] = useState<Veiculo | null>(null)

  return (
    <section className="app-form__secao" aria-labelledby="titulo-veiculos">
      <div className="app-barra">
        <h3 id="titulo-veiculos" className="t-overline ws-muted app-sem-margem">
          Veículos
        </h3>
        {!editando && (
          <Botao pequeno variante="fantasma" icone="mais" onClick={() => setEditando('novo')}>
            Adicionar veículo
          </Botao>
        )}
      </div>

      {isPending && <FoamLoader rotulo="Carregando veículos" />}
      {isError && <p className="ws-help ws-help--error">Não foi possível carregar os veículos.</p>}
      {veiculos?.length === 0 && !editando && (
        <p className="ws-muted app-sem-margem">
          Nenhum veículo cadastrado. Adicione a placa para agendar.
        </p>
      )}

      {veiculos?.map((v) =>
        editando !== 'novo' && editando?.id === v.id ? (
          <FormularioVeiculo
            key={v.id}
            clienteId={clienteId}
            veiculo={v}
            aoConcluir={() => setEditando(null)}
          />
        ) : (
          <div key={v.id} className="app-barra">
            <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
              <Placa valor={v.placa} />
              <div>
                <div className="t-body-strong">{v.modelo}</div>
                {v.cor && <div className="t-caption ws-muted">{v.cor}</div>}
              </div>
            </div>
            <div className="app-acoes-linha">
              <Botao
                pequeno
                apenasIcone
                variante="fantasma"
                icone="editar"
                aria-label={`Editar ${v.placa}`}
                onClick={() => setEditando(v)}
              />
              {ehDono && (
                <Botao
                  pequeno
                  apenasIcone
                  variante="fantasma"
                  icone="lixeira"
                  aria-label={`Excluir ${v.placa}`}
                  onClick={() => setExcluindo(v)}
                />
              )}
            </div>
          </div>
        ),
      )}

      {editando === 'novo' && (
        <FormularioVeiculo clienteId={clienteId} aoConcluir={() => setEditando(null)} />
      )}

      <DialogoConfirmacao
        aberto={Boolean(excluindo)}
        titulo={`Excluir o veículo ${excluindo?.placa ?? ''}?`}
        texto="O veículo sai do cadastro do cliente. Veículos com agendamentos não podem ser excluídos."
        rotuloCancelar="Manter veículo"
        rotuloConfirmar="Excluir veículo"
        confirmando={excluir.isPending}
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={() =>
          excluindo &&
          excluir.mutate(excluindo.id, {
            onSuccess: () => {
              toast.sucesso('Veículo excluído')
              setExcluindo(null)
            },
            onError: (e) => {
              toast.erro('Não foi possível excluir', mensagemDeErro(e))
              setExcluindo(null)
            },
          })
        }
      />
    </section>
  )
}
