import { Loader2 } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Button } from '@/components/ui/button'
import { FormAlert } from '@/components/ui/form-alert'
import { SelectField, TextAreaField, TextField } from '@/components/ui/form-fields'
import { categoryList, categoryOptions, priorityList, priorityOptions } from '../ticket-labels'
import type { TicketCategory, TicketPriority } from '../types'

// Valores del formulario: '' mientras el usuario no elige categoría o prioridad //
export type TicketFormValues = {
  title: string
  description: string
  category: TicketCategory | ''
  priority: TicketPriority | ''
}

export type TicketFormErrors = Partial<Record<keyof TicketFormValues, string>>

type TicketFormProps = {
  // valores iniciales (al editar) //
  initialValues?: Partial<TicketFormValues>
  // errores por campo (de zod o del api) y error general //
  fieldErrors?: TicketFormErrors
  errorMessage?: string | null
  isSubmitting?: boolean
  submitLabel: string
  submittingLabel: string
  onSubmit: (values: TicketFormValues) => void
  onCancel?: () => void
}

const emptyValues: TicketFormValues = { title: '', description: '', category: '', priority: '' }

// Ayuda corta para elegir la prioridad correcta //
const priorityHints: Record<TicketPriority, string> = {
  critical: 'Bloquea a varias personas o la operación',
  high: 'Me impide trabajar',
  medium: 'Me afecta, pero tengo alternativa',
  low: 'Molestia menor o solicitud',
}

// Selector de prioridad en tarjetas (radio group accesible) //
function PrioritySelector({
  value,
  error,
  onChange,
}: Readonly<{ value: TicketPriority | ''; error?: string; onChange: (priority: TicketPriority) => void }>) {
  return (
    <fieldset className="space-y-1.5" aria-describedby={error ? 'priority-error' : undefined}>
      <legend className="text-sm font-medium text-strong">Prioridad</legend>
      <div className="grid grid-cols-2 gap-2 pt-1.5 sm:grid-cols-4">
        {priorityList.map((priority) => {
          const { label, className, bars } = priorityOptions[priority]
          const isSelected = value === priority
          return (
            <label
              key={priority}
              className={`relative flex cursor-pointer flex-col gap-1.5 rounded-lg border p-3 transition-colors focus-within:ring-4 focus-within:ring-accent/15 ${
                isSelected ? 'border-accent bg-active/50' : 'border-line hover:bg-hover'
              } ${error && !value ? 'border-red-500/60' : ''}`}
            >
              <input
                type="radio"
                name="priority"
                value={priority}
                checked={isSelected}
                onChange={() => onChange(priority)}
                className="sr-only"
              />
              <span className={`flex items-center gap-1.5 text-sm font-semibold ${className}`}>
                <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`w-[3px] rounded-sm bg-current ${level <= bars ? '' : 'opacity-20'}`}
                      style={{ height: `${level * 25}%` }}
                    />
                  ))}
                </span>
                {label}
              </span>
              <span className="text-xs leading-snug text-label">{priorityHints[priority]}</span>
            </label>
          )
        })}
      </div>
      {error && (
        <p id="priority-error" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </fieldset>
  )
}

// Formulario de crear / editar ticket. No valida ni guarda: entrega los valores en onSubmit //
export function TicketForm({
  initialValues,
  fieldErrors = {},
  errorMessage,
  isSubmitting = false,
  submitLabel,
  submittingLabel,
  onSubmit,
  onCancel,
}: Readonly<TicketFormProps>) {
  const [values, setValues] = useState<TicketFormValues>({ ...emptyValues, ...initialValues })

  const setField = <Key extends keyof TicketFormValues>(key: Key, value: TicketFormValues[Key]) =>
    setValues((current) => ({ ...current, [key]: value }))

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="space-y-5 p-5 sm:p-6">
        {errorMessage && <FormAlert message={errorMessage} />}

        <TextField
          id="title"
          label="Título"
          placeholder="Ej. La PC de recepción no enciende"
          hint="Resume el problema en una frase."
          maxLength={200}
          value={values.title}
          error={fieldErrors.title}
          onChange={(event) => setField('title', event.target.value)}
        />

        <TextAreaField
          id="description"
          label="Descripción"
          placeholder="¿Qué pasa? ¿Desde cuándo? ¿Qué intentaste?"
          hint="Mientras más detalle, más rápido lo resolvemos."
          maxLength={5000}
          rows={6}
          value={values.description}
          error={fieldErrors.description}
          onChange={(event) => setField('description', event.target.value)}
        />

        <div className="sm:max-w-xs">
          <SelectField
            id="category"
            label="Categoría"
            placeholder="Selecciona una categoría"
            value={values.category}
            error={fieldErrors.category}
            options={categoryList.map((category) => ({ value: category, label: categoryOptions[category].label }))}
            onChange={(event) => setField('category', event.target.value as TicketCategory)}
          />
        </div>

        <PrioritySelector
          value={values.priority}
          error={fieldErrors.priority}
          onChange={(priority) => setField('priority', priority)}
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-line bg-page/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  )
}
