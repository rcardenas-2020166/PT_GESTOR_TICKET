import { ChevronDown, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  categoryList,
  categoryOptions,
  priorityList,
  priorityOptions,
  statusList,
  statusOptions,
} from '../ticket-labels'
import type { TicketFilterValues } from '../types'
import { SearchInput } from '@/components/ui/search-input'

type TicketFiltersProps = {
  values: TicketFilterValues
  onChange: (values: TicketFilterValues) => void
}

type SelectFilterProps = {
  id: string
  label: string
  value: string | undefined
  options: { value: string; label: string }[]
  onChange: (value: string | undefined) => void
}

function SelectFilter({ id, label, value, options, onChange }: Readonly<SelectFilterProps>) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1 sm:max-w-[200px]">
      <label htmlFor={id} className="text-xs font-medium text-label">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value || undefined)}
          className={`h-9 w-full appearance-none rounded-lg border bg-surface pl-3 pr-8 text-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15 ${
            value ? 'border-accent/50 text-strong' : 'border-line text-body'
          }`}
        >
          <option value="">Todos</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-icon" />
      </div>
    </div>
  )
}

// Barra de filtros controlada  //
export function TicketFilters({ values, onChange }: Readonly<TicketFiltersProps>) {
  const hasFilters = 
    Boolean(
      values.status || 
      values.priority || 
      values.category ||
      values.search)

  return (
    <div className="space-y-3 border-b border-line p-4">
      <SearchInput
        id="filter-search"
        label="Buscar"
        placeholder="Buscar por título o descripción"
        value={values.search}
        onChange={(search) => onChange({ ...values, search })}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <SelectFilter
          id="filter-status"
          label="Estado"
          value={values.status}
          options={statusList.map((value) => ({ value, label: statusOptions[value].label }))}
          onChange={(status) => onChange({ ...values, status: status as TicketFilterValues['status'] })}
        />
        <SelectFilter
          id="filter-priority"
          label="Prioridad"
          value={values.priority}
          options={priorityList.map((value) => ({ value, label: priorityOptions[value].label }))}
          onChange={(priority) => onChange({ ...values, priority: priority as TicketFilterValues['priority'] })}
        />
        <SelectFilter
          id="filter-category"
          label="Categoría"
          value={values.category}
          options={categoryList.map((value) => ({ value, label: categoryOptions[value].label }))}
          onChange={(category) => onChange({ ...values, category: category as TicketFilterValues['category'] })}
        />

        {hasFilters && (
          <Button variant="ghost" onClick={() => onChange({})} className="self-start sm:self-auto">
            <X className="size-4" />
            Limpiar filtros
          </Button>
        )}
      </div>
    </div>
  )
}
