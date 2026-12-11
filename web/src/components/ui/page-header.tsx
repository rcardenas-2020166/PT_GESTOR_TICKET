import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  description?: string
  actions?: ReactNode
}

// Encabezado de una vista: título, descripción y acciones a la derecha //
export function PageHeader({ title, description, actions }: Readonly<PageHeaderProps>) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold text-strong">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-label">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
