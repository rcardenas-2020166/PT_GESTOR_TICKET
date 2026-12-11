import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'

type SearchInputProps = {
  id: string
  label: string
  // valor actual//
  value: string | undefined
  // se llama cuando el usuario deja de escribir; undefined = búsqueda vacía //
  onChange: (value: string | undefined) => void
  placeholder?: string
  // milisegundos que espera después de la última tecla antes de avisar //
  debounceMs?: number
}

// Campo de búsqueda con lupa, botón para borrar y espera mientras se escribe //
export function SearchInput({ id, label, value, onChange, placeholder, debounceMs = 400 }: Readonly<SearchInputProps>) {
  const [text, setText] = useState(value ?? '')

  const [syncedValue, setSyncedValue] = useState(value)
  if (value !== syncedValue) {
    setSyncedValue(value)
    setText(value ?? '')
  }

  // avisa el cambio solo cuando el usuario deja de escribir //
  useEffect(() => {
    const trimmed = text.trim()
    if (trimmed === (value ?? '')) return

    const timeout = setTimeout(() => onChange(trimmed || undefined), debounceMs)
    return () => clearTimeout(timeout)
  }, [text, value, onChange, debounceMs])

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-label">
        {label}
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-icon" />
        <input
          id={id}
          type="search"
          value={text}
          maxLength={100}
          onChange={(event) => setText(event.target.value)}
          placeholder={placeholder}
          className={`h-9 w-full rounded-lg border bg-surface pl-9 pr-9 text-sm text-strong outline-none transition placeholder:text-icon focus:border-accent focus:ring-4 focus:ring-accent/15 [&::-webkit-search-cancel-button]:appearance-none ${
            text ? 'border-accent/50' : 'border-line'
          }`}
        />
        {text && (
          <button
            type="button"
            onClick={() => {
              setText('')
              onChange(undefined)
            }}
            aria-label="Borrar búsqueda"
            className="absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-icon hover:bg-hover hover:text-strong"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    </div>
  )
}
