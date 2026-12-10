import type { LucideIcon } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode } from 'react';

export type AuthFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> & {
    id : string,
    label : string,
    icon : LucideIcon,
    hint? : string,
    // elemento adicional como ver la pass
    trailing?: ReactNode
}

// Campo de formulario con etiqueta e icono usado en login y registro //
export function AuthField({ id, label, icon: Icon, hint, trailing, ...inputProps }: Readonly<AuthFieldProps>) {
  const hintId = hint ? `${id}-hint` : undefined

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-strong">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-icon" />
        <input
          id={id}
          aria-describedby={hintId}
          {...inputProps}
          className={`h-11 w-full rounded-lg border border-line bg-surface pl-10 text-sm text-strong outline-none transition placeholder:text-icon focus:border-accent focus:ring-4 focus:ring-accent/15 ${
            trailing ? 'pr-11' : 'pr-3'
          }`}
        />
        {trailing}
      </div>
      {hint && (
        <p id={hintId} className="text-xs text-label">
          {hint}
        </p>
      )}
    </div>
  )
}