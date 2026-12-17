import { AlternadorTema } from '@/shared/ui/AlternadorTema'
import { BuscaGlobal } from '@/features/busca/components/BuscaGlobal'
import { SinoDoDia } from '@/features/agendamentos/components/SinoDoDia'

/** Navbar: busca global no centro, avisos e alternância de tema à direita. */
export function BarraSuperior() {
  return (
    <header className="app-topo">
      <div className="app-topo__centro">
        <BuscaGlobal />
      </div>

      <div className="app-topo__direita">
        <SinoDoDia />
        <AlternadorTema />
      </div>
    </header>
  )
}
