import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/shared/utils/cn'
import { Icone, type NomeIcone } from '@/shared/ui/Icone'

interface MoldeProps {
  rotulo: string
  obrigatorio?: boolean
  ajuda?: ReactNode
  erro?: string
  sucesso?: string
  idAjuda: string
  className?: string
  children: ReactNode
}

/** Anatomia do TextField: rótulo sempre visível, controle e linha de ajuda/erro. */
function Molde({
  rotulo,
  obrigatorio,
  ajuda,
  erro,
  sucesso,
  idAjuda,
  className,
  children,
}: MoldeProps) {
  const mensagem = erro ?? sucesso ?? ajuda
  return (
    <label className={cn('ws-field', className)}>
      <span className="ws-field__label">
        {rotulo} {obrigatorio && <span className="req">*</span>}
      </span>
      {children}
      {mensagem && (
        <span
          id={idAjuda}
          className={cn('ws-help', erro && 'ws-help--error', !erro && sucesso && 'ws-help--ok')}
        >
          {erro && <Icone nome="alerta" pequeno />}
          {!erro && sucesso && <Icone nome="check" pequeno />}
          {mensagem}
        </span>
      )}
    </label>
  )
}

interface ComunsProps {
  rotulo: string
  obrigatorio?: boolean
  ajuda?: ReactNode
  erro?: string
  sucesso?: string
  classeCampo?: string
}

export interface CampoTextoProps extends ComunsProps, InputHTMLAttributes<HTMLInputElement> {
  icone?: NomeIcone
}

export const CampoTexto = forwardRef<HTMLInputElement, CampoTextoProps>(function CampoTexto(
  { rotulo, obrigatorio, ajuda, erro, sucesso, classeCampo, icone, className, ...props },
  ref,
) {
  const idAjuda = useId()
  const input = (
    <input
      ref={ref}
      className={cn('ws-input', sucesso && !erro && 'is-valid', className)}
      aria-invalid={erro ? true : undefined}
      aria-describedby={erro || sucesso || ajuda ? idAjuda : undefined}
      aria-required={obrigatorio || undefined}
      {...props}
    />
  )
  return (
    <Molde {...{ rotulo, obrigatorio, ajuda, erro, sucesso, idAjuda }} className={classeCampo}>
      {icone ? (
        <span className="ws-input-wrap">
          <Icone nome={icone} />
          {input}
        </span>
      ) : (
        input
      )}
    </Molde>
  )
})

export interface CampoSelecaoProps extends ComunsProps, SelectHTMLAttributes<HTMLSelectElement> {
  /** Texto da opção vazia inicial, ex.: "Selecione o cliente". */
  placeholder?: string
  children: ReactNode
}

export const CampoSelecao = forwardRef<HTMLSelectElement, CampoSelecaoProps>(function CampoSelecao(
  {
    rotulo,
    obrigatorio,
    ajuda,
    erro,
    sucesso,
    classeCampo,
    className,
    placeholder,
    children,
    ...props
  },
  ref,
) {
  const idAjuda = useId()
  return (
    <Molde {...{ rotulo, obrigatorio, ajuda, erro, sucesso, idAjuda }} className={classeCampo}>
      <span className="ws-select">
        <select
          ref={ref}
          className={cn('ws-input', className)}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro || ajuda ? idAjuda : undefined}
          aria-required={obrigatorio || undefined}
          {...props}
        >
          {placeholder && (
            <option value="" disabled={obrigatorio}>
              {placeholder}
            </option>
          )}
          {children}
        </select>
        <Icone nome="setaBaixo" />
      </span>
    </Molde>
  )
})

export interface CampoAreaTextoProps
  extends ComunsProps, TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const CampoAreaTexto = forwardRef<HTMLTextAreaElement, CampoAreaTextoProps>(
  function CampoAreaTexto(
    { rotulo, obrigatorio, ajuda, erro, sucesso, classeCampo, className, ...props },
    ref,
  ) {
    const idAjuda = useId()
    return (
      <Molde {...{ rotulo, obrigatorio, ajuda, erro, sucesso, idAjuda }} className={classeCampo}>
        <textarea
          ref={ref}
          rows={3}
          className={cn('ws-input', className)}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro || ajuda ? idAjuda : undefined}
          {...props}
        />
      </Molde>
    )
  },
)
