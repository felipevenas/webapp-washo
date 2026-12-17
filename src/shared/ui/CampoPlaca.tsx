import { forwardRef, type ChangeEvent, type ReactNode } from 'react'
import { CampoTexto, type CampoTextoProps } from '@/shared/ui/Campo'
import { Placa } from '@/shared/ui/Placa'
import { normalizarPlaca } from '@/shared/utils/placa'

interface CampoPlacaProps extends Omit<CampoTextoProps, 'onChange' | 'value'> {
  valor: string
  aoMudar: (placa: string) => void
  /** Confirmacão do veículo encontrado pela placa (ex.: "Honda Civic · prata"). */
  mensagemConfirmacao?: ReactNode
  /** Esconde a pré-visualização quando o espaço é muito estreito. */
  semPrevia?: boolean
}

/** PlateField: máscara ABC1234/ABC1D23, pré-visualização Mercosul e mensagem de confirmação. */
export const CampoPlaca = forwardRef<HTMLInputElement, CampoPlacaProps>(function CampoPlaca(
  { valor, aoMudar, erro, ajuda, sucesso, mensagemConfirmacao, semPrevia, ...props },
  ref,
) {
  const placa = normalizarPlaca(valor)
  const incompleta = placa.value.length < 7
  const erroDeFormato = !incompleta && !placa.valid ? 'Formato inválido. Ex.: ABC1D23' : undefined
  const sucessoCalculado = placa.valid
    ? placa.mercosul
      ? 'Placa Mercosul válida.'
      : 'Placa padrão antigo válida.'
    : undefined

  const campo = (
    <CampoTexto
      ref={ref}
      className="ws-input--plate"
      maxLength={8}
      autoComplete="off"
      autoCapitalize="characters"
      spellCheck={false}
      value={placa.value}
      onChange={(e: ChangeEvent<HTMLInputElement>) =>
        aoMudar(normalizarPlaca(e.target.value).value)
      }
      erro={erro ?? erroDeFormato}
      sucesso={erro ? undefined : (sucesso ?? sucessoCalculado)}
      ajuda={ajuda ?? 'Padrão antigo ou Mercosul.'}
      {...props}
    />
  )

  if (semPrevia) return campo

  return (
    <div className="app-campo-placa">
      {campo}
      <div className="app-campo-placa__previa" aria-live="polite">
        <span className="ws-field__label">Pré-visualização</span>
        <Placa valor={placa.value} />
        {mensagemConfirmacao ? (
          <span className="app-campo-placa__msg">{mensagemConfirmacao}</span>
        ) : (
          placa.valid && <span className="app-campo-placa__msg ws-muted">Placa válida.</span>
        )}
      </div>
    </div>
  )
})
