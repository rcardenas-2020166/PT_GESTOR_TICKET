import type { LucideIcon } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode } from 'react';

export type AuthFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> & {
    id : string,
    label : string,
    icon : LucideIcon,
    hint? : string,
    // mensaje de error del campo //
    error? : string,
    // elemento adicional como ver la pass
    trailing?: ReactNode
}

// Campo de formulario con etiqueta e icono usado en login y registro //
export function AuthField({ id, label, icon: Icon, hint, error, trailing, ...inputProps }: Readonly<AuthFieldProps>) {
  const messageId = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-strong">
        {label}
      </label>
      <div className="relative">
        <Icon
          className={`pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 ${
            error ? 'text-red-500' : 'text-icon'
          }`}
        />
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={messageId}
          {...inputProps}
          className={`h-11 w-full rounded-lg border bg-surface pl-10 text-sm text-strong outline-none transition placeholder:text-icon focus:ring-4 ${
            error
              ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/15'
              : 'border-line focus:border-accent focus:ring-accent/15'
          } ${trailing ? 'pr-11' : 'pr-3'}`}
        />
        {trailing}
      </div>
      {error ? (
        <p id={messageId} className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : (
        hint && (
          <p id={messageId} className="text-xs text-label">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
