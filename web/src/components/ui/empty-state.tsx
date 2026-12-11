import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}

// Mensaje para listas vacías o búsquedas sin resultados //
export function EmptyState({ icon: Icon, title, description, action }: Readonly<EmptyStateProps>) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-hover text-icon">
        <Icon className="size-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-strong">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-label">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
