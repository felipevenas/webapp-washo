import { useState } from 'react'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { Tabela, type Coluna } from '@/shared/ui/Tabela'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useToast } from '@/shared/contexts/ToastContext'
import { ErroApi, mensagemDeErro } from '@/shared/api/erros'
import { formatarCentavos } from '@/shared/utils/moeda'
import { formatarDuracao } from '@/shared/utils/datas'
import { ROTULO_DA_CATEGORIA, type Servico } from '@/features/estoque/catalogo/domain/servico'
import { useExcluirServico, useServicos } from '@/features/estoque/catalogo/hooks/useServicos'
import { GavetaServico } from '@/features/estoque/catalogo/components/GavetaServico'

/** Aba "Serviços": lista, busca e CRUD do catálogo. */
export function CatalogoServicos() {
  const [busca, setBusca] = useState('')
  const buscaAdiada = useDebounce(busca)
  const { data: servicos, isPending, isError, refetch } = useServicos(buscaAdiada)
  const excluir = useExcluirServico()
  const toast = useToast()

  const [gaveta, setGaveta] = useState<{ aberto: boolean; servico: Servico | null }>({
    aberto: false,
    servico: null,
  })
  const [excluindo, setExcluindo] = useState<Servico | null>(null)

  const abrirNovo = () => setGaveta({ aberto: true, servico: null })
  const abrir = (servico: Servico) => setGaveta({ aberto: true, servico })

  const colunas: Coluna<Servico>[] = [
    { titulo: 'Nome', celula: (s) => <span className="t-body-strong">{s.nome}</span> },
    { titulo: 'Categoria', celula: (s) => ROTULO_DA_CATEGORIA[s.categoria] },
    { titulo: 'Duração', celula: (s) => formatarDuracao(s.duracao_minutos) },
    {
      titulo: 'Situação',
      celula: (s) => (s.ativo ? 'Ativo' : <span className="ws-muted">Inativo</span>),
    },
    { titulo: 'Preço', numerica: true, celula: (s) => formatarCentavos(s.preco_centavos) },
    {
      titulo: 'Ações',
      largura: '96px',
      celula: (s) => (
        <div className="app-acoes-linha" onClick={(e) => e.stopPropagation()}>
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="editar"
            aria-label={`Editar ${s.nome}`}
            onClick={() => abrir(s)}
          />
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="lixeira"
            aria-label={`Excluir ${s.nome}`}
            onClick={() => setExcluindo(s)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <div className="app-barra">
        <CampoTexto
          rotulo="Buscar serviço"
          icone="buscar"
          type="search"
          placeholder="Nome do serviço"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <Botao variante="primario" icone="mais" onClick={abrirNovo}>
          Novo serviço
        </Botao>
      </div>

      {isPending ? (
        <EsqueletoDeLista rotulo="Carregando serviços" />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar os serviços"
          texto="Verifique a conexão e tente de novo."
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : servicos.length === 0 ? (
        buscaAdiada ? (
          <EstadoVazio
            titulo="Nenhum serviço encontrado"
            texto={`Nada com “${buscaAdiada}”. Confira a grafia ou limpe a busca.`}
            acao={<Botao onClick={() => setBusca('')}>Limpar busca</Botao>}
          />
        ) : (
          <EstadoVazio
            titulo="Nenhum serviço ainda"
            texto="Cadastre o que você oferece, com preço e duração, para começar a agendar."
            acao={
              <Botao variante="primario" icone="mais" onClick={abrirNovo}>
                Novo serviço
              </Botao>
            }
          />
        )
      ) : (
        <Tabela
          legenda="Serviços"
          colunas={colunas}
          itens={servicos}
          chave={(s) => s.id}
          selecionado={gaveta.aberto ? gaveta.servico?.id : null}
          aoAbrir={abrir}
        />
      )}

      <GavetaServico
        aberto={gaveta.aberto}
        servico={gaveta.servico}
        aoFechar={() => setGaveta({ aberto: false, servico: null })}
        aoCriar={(novo) => setGaveta({ aberto: true, servico: novo })}
      />

      <DialogoConfirmacao
        aberto={Boolean(excluindo)}
        titulo={`Excluir o serviço ${excluindo?.nome ?? ''}?`}
        texto="O serviço sai do catálogo junto com a lista de produtos usados. Serviços com agendamentos não podem ser excluídos: desative-os para manter o histórico."
        rotuloCancelar="Manter serviço"
        rotuloConfirmar="Excluir serviço"
        confirmando={excluir.isPending}
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={() =>
          excluindo &&
          excluir.mutate(excluindo.id, {
            onSuccess: () => toast.sucesso('Serviço excluído'),
            onError: (e) =>
              toast.erro(
                'Não foi possível excluir',
                e instanceof ErroApi && e.codigo === '23503'
                  ? 'Este serviço tem agendamentos. Desative-o para manter o histórico.'
                  : mensagemDeErro(e),
              ),
            onSettled: () => setExcluindo(null),
          })
        }
      />
    </>
  )
}
