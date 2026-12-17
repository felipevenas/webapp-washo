import { useId, useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { Botao } from '@/shared/ui/Botao'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { CampoAreaTexto } from '@/shared/ui/Campo'
import { CampoPlaca } from '@/shared/ui/CampoPlaca'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { Icone, type NomeIcone } from '@/shared/ui/Icone'
import { ItemDeChecklist } from '@/shared/ui/ItemDeChecklist'
import { PlacaTexto } from '@/shared/ui/Placa'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import { formatarHora } from '@/shared/utils/datas'
import { normalizarPlaca } from '@/shared/utils/placa'
import {
  DEFINICOES_CHECKIN,
  MAX_FOTOS_ENTRADA,
  encontrarPendentePorPlaca,
  itensParaRpc,
  validarArquivoImagem,
  validarCheckin,
  type EstadoCheckin,
  type PendenteCheckin,
  type TipoCheckin,
} from '@/features/checkin/domain/checkin'
import {
  useConfirmarCheckin,
  usePendentesCheckin,
} from '@/features/checkin/hooks/useCheckin'
import '@/features/checkin/components/checkin.css'

const ICONE_DO_ITEM: Record<TipoCheckin, NomeIcone> = {
  pintura: 'pincel',
  vidros: 'vidro',
  rodas: 'pneu',
  objetos: 'sacola',
}

function SeletorDeFotoAvaria({
  rotulo,
  arquivo,
  aoEscolher,
  aoRemover,
}: {
  rotulo: string
  arquivo: File | undefined
  aoEscolher: (arquivo: File) => void
  aoRemover: () => void
}) {
  const idInput = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  function aoMudar(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (arquivo) aoEscolher(arquivo)
  }

  return (
    <div className="app-checkin__foto-avaria">
      <input
        ref={inputRef}
        id={idInput}
        className="ws-sr"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={`Foto da avaria: ${rotulo}`}
        onChange={aoMudar}
      />
      {arquivo ? (
        <span className="app-checkin__arquivo">
          <span className="t-caption">{arquivo.name}</span>
          <Botao pequeno variante="fantasma" onClick={aoRemover}>
            Remover foto
          </Botao>
        </span>
      ) : (
        <Botao pequeno icone="camera" onClick={() => inputRef.current?.click()}>
          Adicionar foto da avaria
        </Botao>
      )}
    </div>
  )
}

function FormularioCheckin({
  pendente,
  aoConcluir,
}: {
  pendente: PendenteCheckin
  aoConcluir: (pendente: PendenteCheckin) => void
}) {
  const toast = useToast()
  const confirmar = useConfirmarCheckin()
  const [respostas, setRespostas] = useState<Partial<Record<TipoCheckin, EstadoCheckin>>>({})
  const [observacoes, setObservacoes] = useState<Partial<Record<TipoCheckin, string>>>({})
  const [fotosEntrada, setFotosEntrada] = useState<File[]>([])
  const [fotosAvaria, setFotosAvaria] = useState<Partial<Record<TipoCheckin, File>>>({})
  const [erroFoto, setErroFoto] = useState<string | null>(null)
  const entradaRef = useRef<HTMLInputElement>(null)

  const fotosAvariaBool: Partial<Record<TipoCheckin, boolean>> = {}
  for (const [tipo, arquivo] of Object.entries(fotosAvaria)) {
    fotosAvariaBool[tipo as TipoCheckin] = Boolean(arquivo)
  }
  const validacao = validarCheckin({
    respostas,
    observacoes,
    fotosEntradaQuantidade: fotosEntrada.length,
    fotosAvaria: fotosAvariaBool,
  })

  function escolherFotosEntrada(e: ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (!arquivos.length) return
    const restantes = MAX_FOTOS_ENTRADA - fotosEntrada.length
    if (restantes <= 0) {
      setErroFoto(`Você já adicionou ${MAX_FOTOS_ENTRADA} fotos.`)
      return
    }
    const aceitos: File[] = []
    let erro: string | null = null
    for (const arquivo of arquivos.slice(0, restantes)) {
      const problema = validarArquivoImagem(arquivo)
      if (problema) erro = problema
      else aceitos.push(arquivo)
    }
    if (arquivos.length > restantes) erro = `Limite de ${MAX_FOTOS_ENTRADA} fotos de entrada.`
    setErroFoto(erro)
    if (aceitos.length) setFotosEntrada((atual) => [...atual, ...aceitos])
  }

  function escolherFotoAvaria(tipo: TipoCheckin, arquivo: File) {
    const problema = validarArquivoImagem(arquivo)
    if (problema) {
      toast.erro('Foto inválida', problema)
      return
    }
    setFotosAvaria((atual) => ({ ...atual, [tipo]: arquivo }))
  }

  function enviar() {
    if (!validacao.valido || confirmar.isPending) return
    const fotos: { arquivo: File; item_tipo: TipoCheckin | null }[] = fotosEntrada.map(
      (arquivo) => ({ arquivo, item_tipo: null }),
    )
    for (const definicao of DEFINICOES_CHECKIN) {
      const arquivo = fotosAvaria[definicao.tipo]
      if (respostas[definicao.tipo] === 'avaria' && arquivo) {
        fotos.push({ arquivo, item_tipo: definicao.tipo })
      }
    }
    confirmar.mutate(
      {
        agendamentoId: pendente.id,
        itens: itensParaRpc(respostas, observacoes),
        fotos,
      },
      {
        onSuccess: () => {
          toast.sucesso('Check-in confirmado', 'O veículo entrou em lavagem.')
          aoConcluir(pendente)
        },
        onError: (e) => toast.erro('Não foi possível confirmar', mensagemDeErro(e)),
      },
    )
  }

  const faltam = validacao.faltando.length
  const faltamTexto =
    faltam > 0
      ? `Faltam ${faltam} ${faltam === 1 ? 'item' : 'itens'} do checklist.`
      : !validacao.valido
        ? 'Revise os campos indicados para concluir.'
        : 'Tudo respondido. Confira e confirme o check-in.'

  return (
    <div className="app-checkin__form">
      <section className="ws-card app-checkin__resumo" aria-label="Veículo selecionado">
        <div>
          <span className="t-overline ws-muted">Check-in de entrada</span>
          <h2 className="t-subtitle app-sem-margem">
            {pendente.veiculo_modelo ?? 'Veículo'}
            {pendente.veiculo_cor ? ` · ${pendente.veiculo_cor}` : ''}
          </h2>
          <p className="ws-muted app-sem-margem">
            {pendente.cliente_nome ?? 'Cliente'} · {pendente.servico_nome ?? 'Serviço'} ·{' '}
            {formatarHora(new Date(pendente.inicio))}
          </p>
        </div>
        {pendente.veiculo_placa && <PlacaTexto valor={pendente.veiculo_placa} />}
      </section>

      <section className="app-checkin__secao" aria-labelledby="titulo-checklist">
        <h2 id="titulo-checklist" className="t-subtitle app-sem-margem">
          Checklist de entrada
        </h2>
        <p className="ws-muted app-sem-margem">
          Marque OK, Avaria ou N/A em cada ponto. Em Avaria, descreva e anexe uma foto.
        </p>
        <div className="app-checkin__itens">
          {DEFINICOES_CHECKIN.map((definicao) => {
            const resposta = respostas[definicao.tipo]
            return (
              <ItemDeChecklist
                key={definicao.tipo}
                titulo={definicao.titulo}
                icone={ICONE_DO_ITEM[definicao.tipo]}
                valor={resposta}
                aoMudar={(valor) =>
                  setRespostas((atual) => ({ ...atual, [definicao.tipo]: valor }))
                }
              >
                {resposta === 'avaria' && (
                  <>
                    <CampoAreaTexto
                      rotulo={`Observação da avaria: ${definicao.titulo}`}
                      obrigatorio
                      maxLength={500}
                      placeholder="Ex.: risco de 10 cm na porta dianteira direita"
                      value={observacoes[definicao.tipo] ?? ''}
                      erro={validacao.erros[definicao.tipo]}
                      onChange={(e) =>
                        setObservacoes((atual) => ({
                          ...atual,
                          [definicao.tipo]: e.target.value,
                        }))
                      }
                    />
                    <SeletorDeFotoAvaria
                      rotulo={definicao.titulo}
                      arquivo={fotosAvaria[definicao.tipo]}
                      aoEscolher={(arquivo) => escolherFotoAvaria(definicao.tipo, arquivo)}
                      aoRemover={() =>
                        setFotosAvaria((atual) => {
                          const copia = { ...atual }
                          delete copia[definicao.tipo]
                          return copia
                        })
                      }
                    />
                  </>
                )}
              </ItemDeChecklist>
            )
          })}
        </div>
      </section>

      <section className="app-checkin__secao" aria-labelledby="titulo-fotos-entrada">
        <h2 id="titulo-fotos-entrada" className="t-subtitle app-sem-margem">
          Fotos de entrada
        </h2>
        <p className="ws-muted app-sem-margem">
          De 1 a {MAX_FOTOS_ENTRADA} fotos do veículo na chegada, guardadas em bucket privado.
        </p>
        <input
          ref={entradaRef}
          className="ws-sr"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          aria-label="Adicionar fotos de entrada"
          onChange={escolherFotosEntrada}
        />
        <div className="app-checkin__fotos">
          <Botao
            icone="camera"
            disabled={fotosEntrada.length >= MAX_FOTOS_ENTRADA || confirmar.isPending}
            onClick={() => entradaRef.current?.click()}
          >
            Adicionar fotos de entrada ({fotosEntrada.length}/{MAX_FOTOS_ENTRADA})
          </Botao>
          {erroFoto && (
            <span className="ws-help ws-help--error" role="alert">
              <Icone nome="alerta" pequeno />
              {erroFoto}
            </span>
          )}
          {validacao.erros.fotos && (
            <span className="ws-help ws-help--error" role="alert">
              <Icone nome="alerta" pequeno />
              {validacao.erros.fotos}
            </span>
          )}
        </div>
        {fotosEntrada.length > 0 && (
          <ul className="app-checkin__lista-arquivos">
            {fotosEntrada.map((arquivo, indice) => (
              <li key={`${arquivo.name}-${indice}`}>
                <span className="t-caption">{arquivo.name}</span>
                <Botao
                  pequeno
                  variante="fantasma"
                  icone="fechar"
                  aria-label={`Remover ${arquivo.name}`}
                  onClick={() =>
                    setFotosEntrada((atual) => atual.filter((_, i) => i !== indice))
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="app-checkin__rodape">
        <p className="ws-help" aria-live="polite">
          {faltamTexto}
        </p>
        <Botao
          variante="primario"
          carregando={confirmar.isPending}
          disabled={!validacao.valido || confirmar.isPending}
          onClick={enviar}
        >
          Confirmar check-in
        </Botao>
      </div>
    </div>
  )
}

export default function PaginaCheckin() {
  const { data: pendentes = [], isPending, isError, error, refetch } = usePendentesCheckin()
  const [placa, setPlaca] = useState('')
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null)
  const [concluido, setConcluido] = useState<PendenteCheckin | null>(null)

  const selecionado = selecionadoId
    ? (pendentes.find((p) => p.id === selecionadoId) ?? null)
    : null
  const normalizada = normalizarPlaca(placa)
  const mensagemConfirmacao =
    normalizada.value.length === 7
      ? selecionado
        ? `${selecionado.cliente_nome ?? 'Cliente'} · ${selecionado.veiculo_modelo ?? 'Veículo'}${
            selecionado.veiculo_cor ? ` · ${selecionado.veiculo_cor}` : ''
          } · ${selecionado.servico_nome ?? 'Serviço'}`
        : 'Nenhum agendamento aguardando hoje com esta placa.'
      : undefined

  function mudarPlaca(valor: string) {
    setPlaca(valor)
    const placaNormalizada = normalizarPlaca(valor)
    if (!valor) {
      setSelecionadoId(null)
      return
    }
    if (placaNormalizada.valid) {
      setSelecionadoId(encontrarPendentePorPlaca(pendentes, valor)?.id ?? null)
    }
  }

  function selecionar(pendente: PendenteCheckin) {
    setSelecionadoId(pendente.id)
    setPlaca(pendente.veiculo_placa ?? '')
  }

  function novoCheckin() {
    setConcluido(null)
    setPlaca('')
    setSelecionadoId(null)
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Check-in"
        descricao="Receba o veículo, registre o estado de entrada e libere a lavagem."
      />

      {concluido ? (
        <div className="ws-card app-checkin__sucesso">
          <span className="app-checkin__sucesso-ico" aria-hidden="true">
            <Icone nome="check" />
          </span>
          <h2 className="t-subtitle app-sem-margem">Check-in confirmado</h2>
          <p className="ws-muted app-sem-margem">
            {concluido.veiculo_placa ? `${concluido.veiculo_placa} · ` : ''}
            {concluido.veiculo_modelo ?? 'Veículo'} entrou em lavagem e já aparece na Operação.
          </p>
          <div className="app-checkin__sucesso-acoes">
            <Link to="/operacao" className="ws-btn ws-btn--primary">
              Abrir Operação
            </Link>
            <Botao onClick={novoCheckin}>Novo check-in</Botao>
          </div>
        </div>
      ) : isPending ? (
        <EsqueletoDeLista rotulo="Carregando veículos para check-in" linhas={5} />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar os check-ins"
          texto={mensagemDeErro(error)}
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : pendentes.length === 0 ? (
        <EstadoVazio
          titulo="Nenhum veículo aguardando check-in"
          texto="Os agendamentos de hoje em Aguardando aparecem aqui para receber o carro."
          acao={
            <Link to="/agenda" className="ws-btn ws-btn--secondary">
              Abrir agenda
            </Link>
          }
        />
      ) : (
        <div className="app-checkin">
          <section className="ws-card app-checkin__seletor" aria-labelledby="titulo-receber">
            <h2 id="titulo-receber" className="t-subtitle app-sem-margem">
              Qual veículo chegou?
            </h2>
            <CampoPlaca
              rotulo="Placa do veículo"
              obrigatorio
              valor={placa}
              aoMudar={mudarPlaca}
              mensagemConfirmacao={mensagemConfirmacao}
            />
            <div className="app-checkin__pendentes" aria-label="Agendamentos aguardando hoje">
              <span className="ws-field__label">Aguardando check-in hoje</span>
              <div className="app-checkin__botoes-pendentes">
                {pendentes.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="ws-card app-checkin__pendente"
                    aria-pressed={selecionadoId === p.id}
                    onClick={() => selecionar(p)}
                  >
                    <span className="app-checkin__pendente-topo">
                      <PlacaTexto valor={p.veiculo_placa ?? '—'} />
                      <span className="ws-muted t-caption">
                        {formatarHora(new Date(p.inicio))}
                      </span>
                    </span>
                    <span className="t-body-strong">
                      {p.veiculo_modelo ?? 'Veículo'} · {p.cliente_nome ?? 'Cliente'}
                    </span>
                    <span className="t-caption ws-muted">{p.servico_nome ?? 'Serviço'}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {selecionado ? (
            <FormularioCheckin
              key={selecionado.id}
              pendente={selecionado}
              aoConcluir={(p) => setConcluido(p)}
            />
          ) : (
            <EstadoVazio
              titulo="Escolha o veículo"
              texto="Digite a placa ou toque em um agendamento aguardando para abrir o checklist."
            />
          )}
        </div>
      )}
    </>
  )
}
