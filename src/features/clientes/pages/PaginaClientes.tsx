import { useEhDono } from '@/shared/contexts/SessaoContext'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { Tabela, type Coluna } from '@/shared/ui/Tabela'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { PlacaTexto } from '@/shared/ui/Placa'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useToast } from '@/shared/contexts/ToastContext'
import { mensagemDeErro } from '@/shared/api/erros'
import type { Cliente, ClienteComVeiculos } from '@/features/clientes/domain/cliente'
import { useCliente, useClientes, useExcluirCliente } from '@/features/clientes/hooks/useClientes'
import { GavetaCliente } from '@/features/clientes/components/GavetaCliente'

export default function PaginaClientes() {
  const [busca, setBusca] = useState('')
  const buscaAdiada = useDebounce(busca)
  const { data: clientes, isPending, isError, refetch } = useClientes(buscaAdiada)
  const excluir = useExcluirCliente()
  const ehDono = useEhDono()
  const toast = useToast()

  const [gaveta, setGaveta] = useState<{ aberto: boolean; cliente: Cliente | null }>({
    aberto: false,
    cliente: null,
  })
  const [excluindo, setExcluindo] = useState<Cliente | null>(null)

  // `?abrir=<id>` vem da busca global da navbar: abre a gaveta desse cliente.
  const [params, setParams] = useSearchParams()
  const idParaAbrir = params.get('abrir')
  const { data: clienteParaAbrir, isError: erroAoAbrir } = useCliente(idParaAbrir)
  useEffect(() => {
    if (!idParaAbrir || (!clienteParaAbrir && !erroAoAbrir)) return
    if (clienteParaAbrir) setGaveta({ aberto: true, cliente: clienteParaAbrir })
    else toast.erro('Cliente não encontrado', 'Ele pode ter sido excluído.')
    setParams({}, { replace: true })
  }, [idParaAbrir, clienteParaAbrir, erroAoAbrir, setParams, toast])

  const abrirNovo = () => setGaveta({ aberto: true, cliente: null })
  const abrir = (cliente: Cliente) => setGaveta({ aberto: true, cliente })

  const colunas: Coluna<ClienteComVeiculos>[] = [
    { titulo: 'Nome', celula: (c) => <span className="t-body-strong">{c.nome}</span> },
    { titulo: 'Telefone', celula: (c) => c.telefone ?? '—' },
    {
      titulo: 'Veículos',
      celula: (c) =>
        c.veiculos.length ? (
          <span style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            {c.veiculos.map((v) => (
              <PlacaTexto key={v.id} valor={v.placa} />
            ))}
          </span>
        ) : (
          <span className="ws-muted">Nenhum</span>
        ),
    },
    {
      titulo: 'Ações',
      largura: '96px',
      celula: (c) => (
        <div className="app-acoes-linha" onClick={(e) => e.stopPropagation()}>
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="editar"
            aria-label={`Editar ${c.nome}`}
            onClick={() => abrir(c)}
          />
          {ehDono && (
            <Botao
              pequeno
              apenasIcone
              variante="fantasma"
              icone="lixeira"
              aria-label={`Excluir ${c.nome}`}
              onClick={() => setExcluindo(c)}
            />
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <CabecalhoPagina
        titulo="Clientes"
        descricao="Quem traz o carro e os veículos de cada um."
        acoes={
          <Botao variante="primario" icone="mais" onClick={abrirNovo}>
            Novo cliente
          </Botao>
        }
      />

      <div className="app-barra">
        <CampoTexto
          rotulo="Buscar"
          icone="buscar"
          type="search"
          placeholder="Nome, telefone ou e-mail"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      {isPending ? (
        <EsqueletoDeLista rotulo="Carregando clientes" />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar os clientes"
          texto="Verifique a conexão e tente de novo."
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : clientes.length === 0 ? (
        buscaAdiada ? (
          <EstadoVazio
            titulo="Nenhum cliente encontrado"
            texto={`Nada com “${buscaAdiada}”. Confira a grafia ou limpe a busca.`}
            acao={<Botao onClick={() => setBusca('')}>Limpar busca</Botao>}
          />
        ) : (
          <EstadoVazio
            titulo="Nenhum cliente ainda"
            texto="Cadastre o primeiro cliente e os veículos dele para começar a agendar."
            acao={
              <Botao variante="primario" icone="mais" onClick={abrirNovo}>
                Novo cliente
              </Botao>
            }
          />
        )
      ) : (
        <Tabela
          legenda="Clientes"
          colunas={colunas}
          itens={clientes}
          chave={(c) => c.id}
          selecionado={gaveta.aberto ? gaveta.cliente?.id : null}
          aoAbrir={abrir}
        />
      )}

      <GavetaCliente
        aberto={gaveta.aberto}
        cliente={gaveta.cliente}
        aoFechar={() => setGaveta({ aberto: false, cliente: null })}
        aoCriar={(novo) => setGaveta({ aberto: true, cliente: novo })}
      />

      <DialogoConfirmacao
        aberto={Boolean(excluindo)}
        titulo={`Excluir o cliente ${excluindo?.nome ?? ''}?`}
        texto="O cadastro e os veículos dele serão apagados. Clientes com agendamentos não podem ser excluídos."
        rotuloCancelar="Manter cliente"
        rotuloConfirmar="Excluir cliente"
        confirmando={excluir.isPending}
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={() =>
          excluindo &&
          excluir.mutate(excluindo.id, {
            onSuccess: () => toast.sucesso('Cliente excluído'),
            onError: (e) => toast.erro('Não foi possível excluir', mensagemDeErro(e)),
            onSettled: () => setExcluindo(null),
          })
        }
      />
    </>
  )
}
