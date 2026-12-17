import { forwardRef, type ChangeEvent } from 'react'
import { CampoTexto, type CampoTextoProps } from '@/shared/ui/Campo'
import { normalizarPlaca } from '@/shared/utils/placa'

interface CampoPlacaProps extends Omit<CampoTextoProps, 'onChange' | 'value'> {
  valor: string
  aoMudar: (placa: string) => void
}

/** PlateField: máscara automática ABC1234 / ABC1D23, com mensagem de formato. */
export const CampoPlaca = forwardRef<HTMLInputElement, CampoPlacaProps>(function CampoPlaca(
  { valor, aoMudar, erro, ajuda, ...props },
  ref,
) {
  const placa = normalizarPlaca(valor)
  const incompleta = placa.value.length < 7
  const erroDeFormato = !incompleta && !placa.valid ? 'Formato inválido. Ex.: ABC1D23' : undefined
  const sucesso = placa.valid
    ? placa.mercosul
      ? 'Placa Mercosul válida.'
      : 'Placa padrão antigo válida.'
    : undefined

  return (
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
      sucesso={sucesso}
      ajuda={ajuda ?? 'Padrão antigo ou Mercosul.'}
      {...props}
    />
  )
})
