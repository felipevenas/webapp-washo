import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { Tabela, type Coluna } from '@/shared/ui/Tabela'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { Gaveta } from '@/shared/ui/Gaveta'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { Interruptor } from '@/shared/ui/Interruptor'
import { useToast } from '@/shared/contexts/ToastContext'
import { ErroApi, mensagemDeErro } from '@/shared/api/erros'
import type { BoxRow } from '@/shared/api/database.types'
import {
  boxParaFormulario,
  esquemaBox,
  type DadosBox,
  type EntradaBox,
} from '@/features/configuracoes/domain/configuracao'
import {
  useBoxes,
  useExcluirBox,
  useSalvarBox,
} from '@/features/configuracoes/hooks/useConfiguracoes'

const ID_FORM_BOX = 'form-box'

function GavetaBox({
  aberta,
  box,
  aoFechar,
}: {
  aberta: boolean
  box: BoxRow | null
  aoFechar: () => void
}) {
  const salvar = useSalvarBox()
  const toast = useToast()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EntradaBox, unknown, DadosBox>({
    resolver: zodResolver(esquemaBox),
    defaultValues: box ? boxParaFormulario(box) : { nome: '', ordem: '0', ativo: true },
  })

  function enviar(dados: DadosBox) {
    salvar.mutate(
      { id: box?.id, dados },
      {
        onSuccess: () => {
          toast.sucesso(box ? 'Box atualizado' : 'Box criado')
          aoFechar()
        },
        onError: (e) => toast.erro('Não foi possível salvar', mensagemDeErro(e)),
      },
    )
  }

  return (
    <Gaveta
      aberta={aberta}
      aoFechar={aoFechar}
      titulo={box ? `Editar ${box.nome}` : 'Novo box'}
      rodape={
        <>
          <Botao onClick={aoFechar}>Cancelar</Botao>
          <Botao
            type="submit"
            form={ID_FORM_BOX}
            variante="primario"
            carregando={salvar.isPending}
          >
            {box ? 'Salvar alterações' : 'Criar box'}
          </Botao>
        </>
      }
    >
      <form
        id={ID_FORM_BOX}
        className="app-form"
        onSubmit={handleSubmit(enviar)}
        noValidate
      >
        <CampoTexto
          rotulo="Nome do box"
          obrigatorio
          placeholder="Box 5"
          erro={errors.nome?.message}
          {...register('nome')}
        />
        <CampoTexto
          rotulo="Ordem"
          type="number"
          min={0}
          max={999}
          obrigatorio
          ajuda="Boxes com ordem menor aparecem primeiro na Operação."
          erro={errors.ordem?.message}
          {...register('ordem')}
        />
        <Controller
          control={control}
          name="ativo"
          render={({ field }) => (
            <Interruptor
              rotulo="Box ativo"
              ajuda="Boxes inativos não aparecem para agendar nem na Operação."
              ativo={field.value}
              aoMudar={field.onChange}
            />
          )}
        />
      </form>
    </Gaveta>
  )
}

export function SecaoBoxes() {
  const { data: boxes, isPending, isError, error, refetch } = useBoxes()
  const excluir = useExcluirBox()
  const toast = useToast()
  const [editando, setEditando] = useState<{ aberta: boolean; box: BoxRow | null }>({
    aberta: false,
    box: null,
  })
  const [excluindo, setExcluindo] = useState<BoxRow | null>(null)

  const colunas: Coluna<BoxRow>[] = [
    { titulo: 'Box', celula: (b) => <span className="t-body-strong">{b.nome}</span> },
    { titulo: 'Ordem', numerica: true, largura: '88px', celula: (b) => String(b.ordem) },
    {
      titulo: 'Situação',
      largura: '120px',
      celula: (b) => (b.ativo ? 'Ativo' : <span className="ws-muted">Inativo</span>),
    },
    {
      titulo: 'Ações',
      largura: '96px',
      celula: (b) => (
        <div className="app-acoes-linha" onClick={(e) => e.stopPropagation()}>
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="editar"
            aria-label={`Editar ${b.nome}`}
            onClick={() => setEditando({ aberta: true, box: b })}
          />
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="lixeira"
            aria-label={`Excluir ${b.nome}`}
            onClick={() => setExcluindo(b)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <div className="app-barra">
        <p className="ws-muted app-sem-margem">
          Os boxes do pátio aparecem na Operação e no mapa de ocupação.
        </p>
        <Botao variante="primario" icone="mais" onClick={() => setEditando({ aberta: true, box: null })}>
          Novo box
        </Botao>
      </div>

      {isPending ? (
        <EsqueletoDeLista rotulo="Carregando boxes" linhas={4} />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar os boxes"
          texto={mensagemDeErro(error)}
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : boxes.length === 0 ? (
        <EstadoVazio
          titulo="Nenhum box cadastrado"
          texto="Cadastre os boxes do pátio para distribuir os atendimentos."
          acao={
            <Botao variante="primario" icone="mais" onClick={() => setEditando({ aberta: true, box: null })}>
              Novo box
            </Botao>
          }
        />
      ) : (
        <Tabela
          legenda="Boxes do pátio"
          colunas={colunas}
          itens={boxes}
          chave={(b) => b.id}
          selecionado={editando.aberta ? editando.box?.id : null}
          aoAbrir={(b) => setEditando({ aberta: true, box: b })}
        />
      )}

      {editando.aberta && (
        <GavetaBox
          key={editando.box?.id ?? 'nova'}
          aberta
          box={editando.box}
          aoFechar={() => setEditando({ aberta: false, box: null })}
        />
      )}

      <DialogoConfirmacao
        aberto={Boolean(excluindo)}
        titulo={`Excluir o box ${excluindo?.nome ?? ''}?`}
        texto="O box sai do pátio. Boxes com agendamentos vinculados não podem ser excluídos: desative-o para manter o histórico."
        rotuloCancelar="Manter box"
        rotuloConfirmar="Excluir box"
        confirmando={excluir.isPending}
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={() => {
          if (!excluindo) return
          excluir.mutate(excluindo.id, {
            onSuccess: () => {
              toast.sucesso('Box excluído')
              setExcluindo(null)
            },
            onError: (e) => {
              toast.erro(
                'Não foi possível excluir',
                e instanceof ErroApi && e.codigo === '23503'
                  ? 'Este box tem agendamentos vinculados. Desative-o em vez de excluir.'
                  : mensagemDeErro(e),
              )
              setExcluindo(null)
            },
          })
        }}
      />
    </>
  )
}
