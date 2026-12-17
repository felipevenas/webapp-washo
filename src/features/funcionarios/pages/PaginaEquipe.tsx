import { useState } from 'react'
import { CabecalhoPagina } from '@/shared/ui/CabecalhoPagina'
import { Botao } from '@/shared/ui/Botao'
import { CampoTexto } from '@/shared/ui/Campo'
import { Segmentado } from '@/shared/ui/Segmentado'
import { Tabela, type Coluna } from '@/shared/ui/Tabela'
import { EsqueletoDeLista } from '@/shared/ui/Carregando'
import { EstadoVazio } from '@/shared/ui/EstadoVazio'
import { DialogoConfirmacao } from '@/shared/ui/DialogoConfirmacao'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { useToast } from '@/shared/contexts/ToastContext'
import { ErroApi, mensagemDeErro } from '@/shared/api/erros'
import {
  OPCOES_SITUACAO,
  type FiltroSituacao,
  type Funcionario,
} from '@/features/funcionarios/domain/funcionario'
import {
  useExcluirFuncionario,
  useFuncionarios,
} from '@/features/funcionarios/hooks/useFuncionarios'
import { GavetaFuncionario } from '@/features/funcionarios/components/GavetaFuncionario'

const VAZIO_POR_SITUACAO: Record<Exclude<FiltroSituacao, 'todos'>, string> = {
  ativos: 'Nenhum funcionário ativo',
  inativos: 'Nenhum funcionário inativo',
}

export default function PaginaEquipe() {
  const [busca, setBusca] = useState('')
  const [situacao, setSituacao] = useState<FiltroSituacao>('ativos')
  const buscaAdiada = useDebounce(busca)
  const {
    data: funcionarios,
    isPending,
    isError,
    refetch,
  } = useFuncionarios({ busca: buscaAdiada, situacao })
  const excluir = useExcluirFuncionario()
  const toast = useToast()

  const [gaveta, setGaveta] = useState<{ aberto: boolean; funcionario: Funcionario | null }>({
    aberto: false,
    funcionario: null,
  })
  const [excluindo, setExcluindo] = useState<Funcionario | null>(null)

  const abrirNovo = () => setGaveta({ aberto: true, funcionario: null })
  const abrir = (funcionario: Funcionario) => setGaveta({ aberto: true, funcionario })

  const colunas: Coluna<Funcionario>[] = [
    { titulo: 'Nome', celula: (f) => <span className="t-body-strong">{f.nome}</span> },
    { titulo: 'Cargo', celula: (f) => f.cargo ?? '—' },
    { titulo: 'Telefone', celula: (f) => f.telefone ?? '—' },
    {
      titulo: 'Situação',
      celula: (f) => (f.ativo ? 'Ativo' : <span className="ws-muted">Inativo</span>),
    },
    {
      titulo: 'Ações',
      largura: '96px',
      celula: (f) => (
        <div className="app-acoes-linha" onClick={(e) => e.stopPropagation()}>
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="editar"
            aria-label={`Editar ${f.nome}`}
            onClick={() => abrir(f)}
          />
          <Botao
            pequeno
            apenasIcone
            variante="fantasma"
            icone="lixeira"
            aria-label={`Excluir ${f.nome}`}
            onClick={() => setExcluindo(f)}
          />
        </div>
      ),
    },
  ]

  function renderizarVazio() {
    if (buscaAdiada) {
      return (
        <EstadoVazio
          titulo="Nenhum funcionário encontrado"
          texto={`Nada com “${buscaAdiada}”. Confira a grafia ou limpe a busca.`}
          acao={<Botao onClick={() => setBusca('')}>Limpar busca</Botao>}
        />
      )
    }
    if (situacao !== 'todos') {
      return (
        <EstadoVazio
          titulo={VAZIO_POR_SITUACAO[situacao]}
          texto="Troque o filtro para ver o restante da equipe."
          acao={<Botao onClick={() => setSituacao('todos')}>Ver todos</Botao>}
        />
      )
    }
    return (
      <EstadoVazio
        titulo="Nenhum funcionário ainda"
        texto="Cadastre quem trabalha no pátio para atribuir as lavagens."
        acao={
          <Botao variante="primario" icone="mais" onClick={abrirNovo}>
            Novo funcionário
          </Botao>
        }
      />
    )
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Equipe"
        descricao="Quem lava, finaliza e atende no seu lava-jato."
        acoes={
          <Botao variante="primario" icone="mais" onClick={abrirNovo}>
            Novo funcionário
          </Botao>
        }
      />

      <div className="app-barra">
        <CampoTexto
          rotulo="Buscar"
          icone="buscar"
          type="search"
          placeholder="Nome do funcionário"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <Segmentado
          rotulo="Situação"
          opcoes={OPCOES_SITUACAO}
          valor={situacao}
          aoMudar={setSituacao}
        />
      </div>

      {isPending ? (
        <EsqueletoDeLista rotulo="Carregando equipe" />
      ) : isError ? (
        <EstadoVazio
          erro
          titulo="Não foi possível carregar a equipe"
          texto="Verifique a conexão e tente de novo."
          acao={<Botao onClick={() => void refetch()}>Tentar de novo</Botao>}
        />
      ) : funcionarios.length === 0 ? (
        renderizarVazio()
      ) : (
        <Tabela
          legenda="Equipe"
          colunas={colunas}
          itens={funcionarios}
          chave={(f) => f.id}
          selecionado={gaveta.aberto ? gaveta.funcionario?.id : null}
          aoAbrir={abrir}
        />
      )}

      <GavetaFuncionario
        aberto={gaveta.aberto}
        funcionario={gaveta.funcionario}
        aoFechar={() => setGaveta({ aberto: false, funcionario: null })}
      />

      <DialogoConfirmacao
        aberto={Boolean(excluindo)}
        titulo={`Excluir o funcionário ${excluindo?.nome ?? ''}?`}
        texto="O cadastro será apagado. Quem já tem agendamentos não pode ser excluído: nesse caso, desative o funcionário para manter o histórico."
        rotuloCancelar="Manter funcionário"
        rotuloConfirmar="Excluir funcionário"
        confirmando={excluir.isPending}
        aoCancelar={() => setExcluindo(null)}
        aoConfirmar={() =>
          excluindo &&
          excluir.mutate(excluindo.id, {
            onSuccess: () => toast.sucesso('Funcionário excluído'),
            onError: (e) =>
              toast.erro(
                'Não foi possível excluir',
                e instanceof ErroApi && e.codigo === '23503'
                  ? 'Este funcionário tem agendamentos. Desative-o para manter o histórico.'
                  : mensagemDeErro(e),
              ),
            onSettled: () => setExcluindo(null),
          })
        }
      />
    </>
  )
}
