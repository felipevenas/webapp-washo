import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Botao } from '@/shared/ui/Botao'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { CampoSelecao, CampoTexto } from '@/shared/ui/Campo'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { Gaveta } from '@/shared/ui/Gaveta'
import { KpiCard } from '@/shared/ui/KpiCard'
import { NivelDeAgua } from '@/shared/ui/NivelDeAgua'
import { Tabela, type Coluna } from '@/shared/ui/Tabela'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import { formatarCentavos, centavosParaTexto } from '@/shared/utils/moeda'
import { formatarDiaMes } from '@/shared/utils/datas'
import { cn } from '@/shared/utils/cn'
import type { LancamentoFinanceiroRow } from '@/shared/api/database.types'
import {
  ROTULO_STATUS_LANCAMENTO,
  dataDoMes,
  esquemaLancamento,
  esquemaMeta,
  lancamentoParaFormulario,
  mesAtual,
  mesValido,
  percentualDaMeta,
  resumoFinanceiro,
  rotuloMes,
  type DadosLancamento,
  type EntradaLancamento,
} from '@/features/financeiro/domain/financeiro'
import {
  useExcluirLancamento,
  useLancamentos,
  useMetaFinanceira,
  useSalvarLancamento,
  useSalvarMeta,
} from '@/features/financeiro/hooks/useFinanceiro'
import '@/features/financeiro/components/financeiro.css'

const ID_FORM_LANCAMENTO = 'form-lancamento'

function hojeIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function GavetaLancamento({
  lancamento,
  aoFechar,
}: {
  lancamento: LancamentoFinanceiroRow | null
  aoFechar: () => void
}) {
  const salvar = useSalvarLancamento()
  const toast = useToast()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EntradaLancamento, unknown, DadosLancamento>({
    resolver: zodResolver(esquemaLancamento),
    defaultValues: lancamento
      ? lancamentoParaFormulario(lancamento)
      : {
          tipo: 'despesa',
          descricao: '',
          valor: '',
          data: hojeIso(),
          status: 'pago',
          categoria: '',
        },
  })

  function enviar(dados: DadosLancamento) {
    salvar.mutate(
      { id: lancamento?.id, dados },
      {
        onSuccess: () => {
          toast.sucesso(lancamento ? 'Lançamento atualizado' : 'Lançamento criado')
          aoFechar()
        },
        onError: (e) => toast.erro('Não foi possível salvar', mensagemDeErro(e)),
      },
    )
  }

  return (
    <Gaveta
      aberta
      aoFechar={aoFechar}
      titulo={lancamento ? 'Editar lançamento' : 'Novo lançamento'}
      topo={lancamento?.origem === 'agendamento' && <span className="ws-status ws-status--ready">Automático</span>}
      rodape={
        <>
          <Botao onClick={aoFechar}>Cancelar</Botao>
          <Botao
            type="submit"
            form={ID_FORM_LANCAMENTO}
            variante="primario"
            carregando={salvar.isPending}
          >
            {lancamento ? 'Salvar alterações' : 'Salvar lançamento'}
          </Botao>
        </>
      }
    >
      <form
        id={ID_FORM_LANCAMENTO}
        className="app-form"
        onSubmit={handleSubmit(enviar)}
        noValidate
      >
        <div className="app-form__grade">
          <CampoSelecao
            rotulo="Tipo"
            obrigatorio
            erro={errors.tipo?.message}
            {...register('tipo')}
          >
            <option value="receita">Receita</option>
            <option value="despesa">Despesa</option>
          </CampoSelecao>
          <CampoSelecao
            rotulo="Status"
            obrigatorio
            erro={errors.status?.message}
            {...register('status')}
          >
            <option value="pago">Pago</option>
            <option value="pendente">Pendente</option>
          </CampoSelecao>
        </div>
        <CampoTexto
          rotulo="Descrição"
          obrigatorio
          placeholder="Ex.: Cera automotiva"
          erro={errors.descricao?.message}
          {...register('descricao')}
        />
        <div className="app-form__grade">
          <CampoTexto
            rotulo="Valor (R$)"
            obrigatorio
            inputMode="decimal"
            placeholder="0,00"
            erro={errors.valor?.message}
            {...register('valor')}
          />
          <CampoTexto
            rotulo="Data"
            type="date"
            obrigatorio
            erro={errors.data?.message}
            {...register('data')}
          />
        </div>
        <CampoTexto
          rotulo="Categoria"
          placeholder="Ex.: Produtos, Aluguel, Serviços"
          erro={errors.categoria?.message}
          {...register('categoria')}
        />
      </form>
    </Gaveta>
  )
}

function GavetaMeta({
  mes,
  valorAtual,
  aoFechar,
}: {
  mes: string
  valorAtual: number | null
  aoFechar: () => void
}) {
  const salvar = useSalvarMeta()
  const toast = useToast()
  const [valor, setValor] = useState(valorAtual ? centavosParaTexto(valorAtual) : '')
  const [erro, setErro] = useState<string | undefined>()

  function enviar() {
    const resultado = esquemaMeta.safeParse({ valor })
    if (!resultado.success) {
      setErro(resultado.error.issues[0]?.message ?? 'Valor inválido.')
      return
    }
    setErro(undefined)
    salvar.mutate(
      { mes, valorCentavos: resultado.data.valor },
      {
        onSuccess: () => {
          toast.sucesso('Meta atualizada', `Meta de ${rotuloMes(mes)} salva.`)
          aoFechar()
        },
        onError: (e) => toast.erro('Não foi possível salvar', mensagemDeErro(e)),
      },
    )
  }

  return (
    <Gaveta
      aberta
      aoFechar={aoFechar}
      titulo={`Meta de ${rotuloMes(mes)}`}
      rodape={
        <>
          <Botao onClick={aoFechar}>Cancelar</Botao>
          <Botao
            type="submit"
            form="form-meta-financeira"
            variante="primario"
            carregando={salvar.isPending}
          >
            Salvar meta
          </Botao>
        </>
      }
    >
      <form
        id="form-meta-financeira"
        className="app-form"
        onSubmit={(e) => {
          e.preventDefault()
          enviar()
        }}
        noValidate
      >
        <CampoTexto
          rotulo="Meta de receita do mês (R$)"
          obrigatorio
          inputMode="decimal"
          placeholder="6000,00"
          ajuda="A barra de meta considera receitas já pagas no mês."
          value={valor}
          erro={erro}
          onChange={(e) => setValor(e.target.value)}
        />
      </form>
    </Gaveta>
  )
}

export default function PaginaFinanceiro() {
  const [mes, setMes] = useState(() => mesAtual())
  const toast = useToast()
  const {
    data: lancamentos = [],
    isPending,
    isError,
    error,
    refetch,
  } = useLancamentos(mes)
  const { data: meta = null, isPending: carregandoMeta } = useMetaFinanceira(mes)
  const excluir = useExcluirLancamento()
  const [editando, setEditando] = useState<{
    aberta: boolean
    lancamento: LancamentoFinanceiroRow | null
  }>({ aberta: false, lancamento: null })
  const [excluindo, setExcluindo] = useState<LancamentoFinanceiroRow | null>(null)
  const [metaAberta, setMetaAberta] = useState(false)

  const resumo = useMemo(() => resumoFinanceiro(lancamentos), [lancamentos])
  const percentual = percentualDaMeta(resumo.receitasCentavos, meta?.valor_centavos ?? null)

  const colunas: Coluna<LancamentoFinanceiroRow>[] = [
    {
      titulo: 'Data',
      largura: '92px',
      celula: (l) => (
        <span className="t-num">{formatarDiaMes(new Date(`${l.data}T12:00:00`))}</span>
      ),
    },
    {
      titulo: 'Descrição',
      celula: (l) => (
        <span>
          <span className="t-body-strong">{l.descricao}</span>
          {l.origem === 'agendamento' && (
            <span className="t-caption ws-muted"> · automático</span>
          )}
        </span>
      ),
    },
    { titulo: 'Categoria', celula: (l) => l.categoria ?? '—' },
    {
      titulo: 'Status',
      largura: '104px',
      celula: (l) => (
        <span
          className={cn(
            'app-financeiro__status',
            l.status === 'pago'
              ? 'app-financeiro__status--pago'
              : 'app-financeiro__status--pendente',
          )}
        >
          {ROTULO_STATUS_LANCAMENTO[l.status]}
        </span>
      ),
    },
    {
      titulo: 'Valor',
      numerica: true,
      largura: '132px',
      celula: (l) =>
        l.tipo === 'despesa' ? (
          <span className="app-financeiro__negativo">
            − {formatarCentavos(l.valor_centavos)}
          </span>
        ) : (
          formatarCentavos(l.valor_centavos)
        ),
    },
    {
      titulo: 'Ações',
      largura: '96px',
      celula: (l) => (
        <div className="app-acoes-linha" onClick={(e) => e.stopPropagation()}>
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="editar"
            aria-label={`Editar ${l.descricao}`}
            onClick={() => setEditando({ aberta: true, lancamento: l })}
          />
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="lixeira"
            aria-label={`Excluir ${l.descricao}`}
            onClick={() => setExcluindo(l)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <CabecalhoPagina
        titulo="Financeiro"
        descricao="Receitas, despesas, resultado e metas do mês."
        acoes={
          <Botao
            variante="primario"
            icone="mais"
            onClick={() => setEditando({ aberta: true, lancamento: null })}
          >
            Novo lançamento
          </Botao>
        }
      />

      <div className="app-barra">
        <CampoTexto
          rotulo="Mês"
          type="month"
          value={mes}
          onChange={(e) => {
            if (mesValido(e.target.value)) setMes(e.target.value)
          }}
        />
        <span className="t-body-strong">{rotuloMes(mes)}</span>
      </div>

      {isPending ? (
        <EsqueletoDeLista rotulo="Carregando financeiro" linhas={6} />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar o financeiro"
          texto={mensagemDeErro(error)}
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : (
        <>
          <div className="app-financeiro__kpis">
            <KpiCard
              icone="dinheiro"
              rotulo="Receitas"
              valor={formatarCentavos(resumo.receitasCentavos)}
              rodape="recebidas no mês"
            />
            <KpiCard
              icone="tendencia"
              rotulo="Despesas"
              valor={formatarCentavos(resumo.despesasCentavos)}
              rodape="pagas no mês"
            />
            <KpiCard
              icone="carteira"
              rotulo="Resultado"
              valor={
                resumo.resultadoCentavos < 0
                  ? `− ${formatarCentavos(Math.abs(resumo.resultadoCentavos))}`
                  : formatarCentavos(resumo.resultadoCentavos)
              }
              rodape="receitas − despesas"
            />
            <KpiCard
              icone="relogio"
              rotulo="A receber"
              valor={formatarCentavos(resumo.aReceberCentavos)}
              rodape="receitas pendentes"
            />
          </div>

          <section className="ws-card app-financeiro__meta" aria-labelledby="titulo-meta">
            <div className="app-financeiro__meta-topo">
              <div>
                <h2 id="titulo-meta" className="t-subtitle app-sem-margem">
                  Meta de {rotuloMes(mes)}
                </h2>
                <p className="ws-muted app-sem-margem">
                  {meta
                    ? `${formatarCentavos(resumo.receitasCentavos)} de ${formatarCentavos(meta.valor_centavos)}`
                    : 'Nenhuma meta definida para este mês.'}
                </p>
              </div>
              <Botao disabled={carregandoMeta} onClick={() => setMetaAberta(true)}>
                {meta ? 'Editar meta' : 'Definir meta'}
              </Botao>
            </div>
            <NivelDeAgua
              grande
              rotulo="Atingimento da meta"
              valor={percentual}
              rotuloAcessivel={
                meta
                  ? `Meta de ${rotuloMes(mes)}: ${percentual}% atingido`
                  : 'Sem meta definida'
              }
            />
          </section>

          {lancamentos.length === 0 ? (
            <div className="ws-card">
              <EstadoVazio
                titulo="Nenhum lançamento neste mês"
                texto="Registre despesas e receitas para acompanhar o resultado."
                acao={
                  <Botao
                    variante="primario"
                    icone="mais"
                    onClick={() => setEditando({ aberta: true, lancamento: null })}
                  >
                    Novo lançamento
                  </Botao>
                }
              />
            </div>
          ) : (
            <Tabela
              legenda={`Lançamentos de ${rotuloMes(mes)}`}
              colunas={colunas}
              itens={lancamentos}
              chave={(l) => l.id}
              selecionado={editando.aberta ? editando.lancamento?.id : null}
              aoAbrir={(l) => setEditando({ aberta: true, lancamento: l })}
            />
          )}
        </>
      )}

      {editando.aberta && (
        <GavetaLancamento
          key={editando.lancamento?.id ?? `novo-${dataDoMes(mes)}`}
          lancamento={editando.lancamento}
          aoFechar={() => setEditando({ aberta: false, lancamento: null })}
        />
      )}

      {metaAberta && (
        <GavetaMeta
          mes={mes}
          valorAtual={meta?.valor_centavos ?? null}
          aoFechar={() => setMetaAberta(false)}
        />
      )}

      <DialogoConfirmacao
        aberto={Boolean(excluindo)}
        titulo={`Excluir o lançamento "${excluindo?.descricao ?? ''}"?`}
        texto="O lançamento sai do financeiro e dos indicadores do mês. Não é possível desfazer."
        rotuloCancelar="Manter lançamento"
        rotuloConfirmar="Excluir lançamento"
        confirmando={excluir.isPending}
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={() => {
          if (!excluindo) return
          excluir.mutate(excluindo.id, {
            onSuccess: () => {
              toast.sucesso('Lançamento excluído')
              setExcluindo(null)
            },
            onError: (e) => {
              toast.erro('Não foi possível excluir', mensagemDeErro(e))
              setExcluindo(null)
            },
          })
        }}
      />
    </>
  )
}
