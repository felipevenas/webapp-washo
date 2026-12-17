import type { StatusAgendamento } from '@/shared/api/database.types'
import { Logo } from '@/shared/ui/Logo'
import { PlacaTexto } from '@/shared/ui/Placa'
import { StatusBadge } from '@/shared/ui/StatusBadge'

/** Prévia ilustrativa do pátio (dados fictícios), com componentes do Design System. */
const PATIO: { placa: string; modelo: string; status: StatusAgendamento }[] = [
  { placa: 'BRA2E19', modelo: 'Honda Civic', status: 'em_lavagem' },
  { placa: 'RTP3C88', modelo: 'Jeep Compass', status: 'pronto' },
  { placa: 'FJK9022', modelo: 'VW T-Cross', status: 'aguardando' },
]

/** Lado esquerdo da autenticação: marca, uma frase e uma prévia curta do pátio. */
export function PainelDeMarca() {
  return (
    <aside className="app-marca" aria-label="Sobre o Washô">
      <Logo sobreEscuro />

      <div className="app-marca__conteudo">
        <div className="app-marca__chamada">
          <p className="t-overline app-marca__selo">Gestão para lava-jatos</p>
          <h2 className="t-title">Gestão que flui.</h2>
          <p className="app-marca__texto">
            O pátio organizado e o cliente sabendo quando o carro fica pronto.
          </p>
        </div>

        <div className="app-marca__previa" aria-hidden="true">
          <div className="app-marca__previa-topo">
            <span className="t-overline">Pátio agora</span>
          </div>
          {PATIO.map((v) => (
            <div key={v.placa} className="app-marca__veiculo">
              <PlacaTexto valor={v.placa} />
              <b>{v.modelo}</b>
              <StatusBadge status={v.status} />
            </div>
          ))}
        </div>
      </div>

      <p className="t-caption app-marca__rodape">© {new Date().getFullYear()} Washô</p>
    </aside>
  )
}
