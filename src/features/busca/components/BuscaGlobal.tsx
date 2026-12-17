import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icone } from '@/shared/ui/Icone'
import { PlacaTexto } from '@/shared/ui/Placa'
import { FoamLoader } from '@/shared/ui/Carregando'
import { usePopover } from '@/shared/hooks/usePopover'
import { destinoDoResultado, type ResultadoBusca } from '@/features/busca/domain/busca'
import { useBuscaGlobal } from '@/features/busca/hooks/useBuscaGlobal'

/**
 * Busca global da navbar (combobox WAI-ARIA): clientes por nome/telefone e veículos por
 * placa/modelo. Ctrl+K (⌘K no Mac) foca o campo; ↑/↓ navegam; Enter abre; Esc fecha.
 */
export function BuscaGlobal() {
  const navegar = useNavigate()
  const { aberto, setAberto, raiz } = usePopover()
  const campo = useRef<HTMLInputElement>(null)
  const idLista = useId()
  const [texto, setTexto] = useState('')
  const [ativo, setAtivo] = useState(0)
  const { data: resultados = [], isFetching, isError, ativa } = useBuscaGlobal(texto)
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  useEffect(() => {
    const aoTeclar = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        campo.current?.focus()
        campo.current?.select()
      }
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [])

  useEffect(() => setAtivo(0), [resultados])

  function escolher(r: ResultadoBusca) {
    setAberto(false)
    setTexto('')
    campo.current?.blur()
    navegar(destinoDoResultado(r))
  }

  function aoTeclar(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setAberto(true)
      if (!resultados.length) return
      const passo = e.key === 'ArrowDown' ? 1 : -1
      setAtivo((i) => (i + passo + resultados.length) % resultados.length)
    } else if (e.key === 'Enter' && aberto && resultados[ativo]) {
      e.preventDefault()
      escolher(resultados[ativo])
    } else if (e.key === 'Escape') {
      setAberto(false)
    }
  }

  const mostrarLista = aberto && ativa
  const idOpcao = (i: number) => `${idLista}-${i}`

  return (
    <div className="app-busca app-popover-raiz" ref={raiz}>
      <span className="ws-input-wrap">
        <Icone nome="buscar" />
        <input
          ref={campo}
          type="search"
          className="ws-input app-busca__campo"
          placeholder="Buscar cliente, telefone ou placa"
          aria-label="Buscar cliente, telefone ou placa"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={mostrarLista}
          aria-controls={idLista}
          aria-activedescendant={mostrarLista && resultados[ativo] ? idOpcao(ativo) : undefined}
          autoComplete="off"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setAberto(true)
          }}
          onFocus={() => setAberto(true)}
          onKeyDown={aoTeclar}
        />
        {!texto && (
          <kbd className="app-busca__atalho" aria-hidden="true">
            {mac ? '⌘K' : 'Ctrl K'}
          </kbd>
        )}
      </span>

      {mostrarLista && (
        <div className="app-popover app-busca__painel">
          <ul
            id={idLista}
            role="listbox"
            aria-label="Resultados da busca"
            className="app-popover__lista"
          >
            {resultados.map((r, i) => (
              <li
                key={`${r.tipo}-${r.id}`}
                id={idOpcao(i)}
                role="option"
                aria-selected={i === ativo}
                className="app-aviso app-busca__opcao"
                onPointerMove={() => setAtivo(i)}
                onClick={() => escolher(r)}
              >
                <Icone nome={r.tipo === 'cliente' ? 'pessoa' : 'carro'} />
                {r.tipo === 'cliente' ? (
                  <span className="app-aviso__texto">
                    <span className="t-body-strong">{r.nome}</span>
                    <span className="t-caption ws-muted">{r.telefone ?? 'Cliente'}</span>
                  </span>
                ) : (
                  <span className="app-aviso__texto">
                    <span className="t-body-strong">
                      <PlacaTexto valor={r.placa} /> · {r.modelo}
                    </span>
                    <span className="t-caption ws-muted">{r.clienteNome}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
          {resultados.length === 0 && (
            <p className="app-popover__vazio ws-muted" role="status">
              {isFetching ? (
                <FoamLoader rotulo="Buscando" />
              ) : isError ? (
                'Não foi possível buscar agora.'
              ) : (
                `Nada encontrado para “${texto.trim()}”.`
              )}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
