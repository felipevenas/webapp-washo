import type { KeyboardEvent, ReactNode } from 'react'
import type { StatusAgendamento } from '@/shared/api/database.types'
import { cn } from '@/shared/utils/cn'
import { Icone } from '@/shared/ui/Icone'
import { NivelDeAgua } from '@/shared/ui/NivelDeAgua'
import { Placa } from '@/shared/ui/Placa'
import { ROTULO_DO_STATUS, StatusBadge } from '@/shared/ui/StatusBadge'

interface VeiculoCardProps {
  placa: string
  modelo: string
  cor?: string | null
  status: StatusAgendamento
  servico: string
  box?: string | null
  /** Progresso do atendimento (0 a 100). */
  progresso?: number
  /** Cronômetro formatado (mm:ss ou hh:mm:ss). */
  tempo?: string
  /** Minutos além do tempo estimado; exibe "+05 min" em status-waiting-ink. */
  atrasoMinutos?: number
  /** Iniciais do responsável; ausente mostra "—". */
  responsavelIniciais?: string | null
  /** Nome completo do responsável para title/tooltip. */
  responsavelNome?: string | null
  /** Desliga o brilho de "Pronto" (ex.: em lista histórica). */
  semBrilho?: boolean
  /** Ações extras no rodapé (ex.: menu "Mover para…"). */
  acoes?: ReactNode
  /** Realce de card selecionado (aberto na gaveta). */
  selecionado?: boolean
  aoAbrir?: () => void
  className?: string
}

function minutosDeAtraso(valor: number): string {
  return `+${String(Math.max(0, Math.round(valor))).padStart(2, '0')} min`
}

/** VehicleCard do Design System: placa, modelo, status, serviço, box, progresso, tempo e avatar. */
export function VeiculoCard({
  placa,
  modelo,
  cor,
  status,
  servico,
  box,
  progresso,
  tempo,
  atrasoMinutos = 0,
  responsavelIniciais,
  responsavelNome,
  semBrilho,
  acoes,
  selecionado,
  aoAbrir,
  className,
}: VeiculoCardProps) {
  const prato = status === 'pronto' && !semBrilho
  const interativo = Boolean(aoAbrir)
  const statusRotulo = ROTULO_DO_STATUS[status]
  const descricao = [modelo, `placa ${placa}`, statusRotulo, servico, box]
    .filter(Boolean)
    .join(', ')

  function aoTeclar(e: KeyboardEvent<HTMLElement>) {
    if (!aoAbrir || (e.key !== 'Enter' && e.key !== ' ')) return
    if ((e.target as HTMLElement).closest('button, a, [role="menu"]')) return
    e.preventDefault()
    aoAbrir()
  }

  return (
    <article
      className={cn(
        'ws-card ws-vcard',
        prato && 'is-ready',
        selecionado && 'app-vcard--selecionado',
        className,
      )}
      tabIndex={interativo ? 0 : undefined}
      role={interativo ? 'button' : undefined}
      aria-label={`${modelo}, placa ${placa}, ${statusRotulo}`}
      title={descricao}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, a, [role="menu"]')) return
        aoAbrir?.()
      }}
      onKeyDown={aoTeclar}
    >
      <div className="ws-vcard__top">
        <div className="app-vcard__ident">
          <Placa valor={placa} />
          <span className="ws-vcard__model">
            {modelo}
            {cor && <span className="ws-muted app-vcard__cor"> · {cor}</span>}
          </span>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="ws-vcard__meta">
        <span>
          <Icone nome="gota" pequeno />
          {servico}
        </span>
        {box && (
          <span>
            <Icone nome="painel" pequeno />
            {box}
          </span>
        )}
      </div>

      <NivelDeAgua
        valor={progresso ?? (status === 'pronto' ? 100 : 0)}
        rotuloAcessivel={`Progresso de ${modelo}`}
      />

      <div className="ws-vcard__foot">
        <span className="app-vcard__tempos">
          {tempo && (
            <span className={cn('ws-timer', atrasoMinutos > 0 && 'app-vcard__atraso')}>
              <Icone nome="relogio" pequeno />
              {tempo}
            </span>
          )}
          {atrasoMinutos > 0 && (
            <span className="ws-timer app-vcard__atraso">{minutosDeAtraso(atrasoMinutos)}</span>
          )}
        </span>
        <span className="app-vcard__rodape">
          {acoes}
          <span className="ws-avatar" title={responsavelNome ?? 'Sem responsável'}>
            {responsavelIniciais || '—'}
          </span>
        </span>
      </div>
    </article>
  )
}
