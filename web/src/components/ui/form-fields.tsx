import { ChevronDown } from 'lucide-react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

// Campos de formulario genéricos: etiqueta, ayuda, error y contador opcional //

const controlBase =
  'w-full rounded-lg border bg-surface text-sm text-strong outline-none transition placeholder:text-icon focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60'

const controlState = (error?: string) =>
  error
    ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/15'
    : 'border-line focus:border-accent focus:ring-accent/15'

type FieldShellProps = {
  id: string
  label: string
  hint?: string
  error?: string
  counter?: { value: number; max: number }
  children: ReactNode
}

function FieldShell({ id, label, hint, error, counter, children }: Readonly<FieldShellProps>) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-strong">
          {label}
        </label>
        {counter && (
          <span className={`text-xs tabular-nums ${counter.value > counter.max ? 'text-red-600 dark:text-red-400' : 'text-label'}`}>
            {counter.value}/{counter.max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-label">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

type CommonProps = {
  id: string
  label: string
  hint?: string
  error?: string
  maxLength?: number
}

const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined

export function TextField({
  id,
  label,
  hint,
  error,
  maxLength,
  value,
  ...props
}: Readonly<CommonProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className' | 'maxLength'>>) {
  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      counter={maxLength ? { value: String(value ?? '').length, max: maxLength } : undefined}
    >
      <input
        id={id}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={`${controlBase} ${controlState(error)} h-10 px-3`}
        {...props}
      />
    </FieldShell>
  )
}

export function TextAreaField({
  id,
  label,
  hint,
  error,
  maxLength,
  value,
  ...props
}: Readonly<CommonProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className' | 'maxLength'>>) {
  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      counter={maxLength ? { value: String(value ?? '').length, max: maxLength } : undefined}
    >
      <textarea
        id={id}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={`${controlBase} ${controlState(error)} min-h-32 resize-y px-3 py-2.5 leading-relaxed`}
        {...props}
      />
    </FieldShell>
  )
}

export function SelectField({
  id,
  label,
  hint,
  error,
  options,
  placeholder,
  ...props
}: Readonly<
  Omit<CommonProps, 'maxLength'> &
    Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className'> & {
      options: { value: string; label: string }[]
      placeholder?: string
    }
>) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error, hint)}
          className={`${controlBase} ${controlState(error)} h-10 appearance-none pl-3 pr-9 ${props.value ? '' : 'text-icon'}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-icon" />
      </div>
    </FieldShell>
  )
}
