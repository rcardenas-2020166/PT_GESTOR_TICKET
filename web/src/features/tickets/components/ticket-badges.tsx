import { categoryOptions, priorityOptions, statusOptions } from '../ticket-labels'
import type { TicketCategory, TicketPriority, TicketStatus } from '../types'

// Estado: píldora de color con punto //
export function StatusBadge({ status }: Readonly<{ status: TicketStatus }>) {
  const { label, className, dotClassName } = statusOptions[status]
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}>
      <span className={`size-1.5 rounded-full ${dotClassName}`} />
      {label}
    </span>
  )
}

// Prioridad: barras de señal (1 a 4) + texto, sin depender solo del color //
export function PriorityBadge({ priority }: Readonly<{ priority: TicketPriority }>) {
  const { label, className, bars } = priorityOptions[priority]
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium ${className}`}>
      <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
        {[1, 2, 3, 4].map((level) => (
          <span
            key={level}
            className={`w-[3px] rounded-sm ${level <= bars ? 'bg-current' : 'bg-current opacity-20'}`}
            style={{ height: `${level * 25}%` }}
          />
        ))}
      </span>
      {label}
    </span>
  )
}

// Categoría: icono + texto en gris //
export function CategoryLabel({ category }: Readonly<{ category: TicketCategory }>) {
  const { label, icon: Icon } = categoryOptions[category]
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-label">
      <Icon className="size-3.5" />
      {label}
    </span>
  )
}
