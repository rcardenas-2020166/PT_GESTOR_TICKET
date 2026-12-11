import { UserAvatar } from '@/components/ui/user-avatar'
import { formatDateTime, formatRelativeDate } from '@/lib/format'
import type { ReactNode } from 'react'
import type { TicketListItem, TicketUser } from '../types'
import { CategoryLabel, PriorityBadge, StatusBadge } from './ticket-badges'

type TicketTableProps = {
  tickets: TicketListItem[]
  // columna "Solicitante": útil para agentes (ven tickets de todos) //
  showRequester?: boolean
  // cómo se pinta el título (p. ej. envuelto en un <Link> al detalle) //
  renderTitle?: (ticket: TicketListItem) => ReactNode
}

function Person({ user, emptyLabel }: Readonly<{ user: TicketUser | null; emptyLabel: string }>) {
  if (!user) return <span className="text-xs italic text-label">{emptyLabel}</span>
  return (
    <span className="flex min-w-0 items-center gap-2">
      <UserAvatar name={user.name} />
      <span className="truncate text-sm text-body">{user.name}</span>
    </span>
  )
}

function CreatedAt({ value }: Readonly<{ value: string }>) {
  return (
    <time dateTime={value} title={formatDateTime(value)} className="whitespace-nowrap text-xs text-label">
      {formatRelativeDate(value)}
    </time>
  )
}

const headerCell = 'px-4 py-2.5 text-left text-xs font-medium text-label'

// Listado de tickets: tabla en escritorio, tarjetas en móvil //
export function TicketTable({ tickets, showRequester = false, renderTitle }: Readonly<TicketTableProps>) {
  const title = (ticket: TicketListItem) =>
    renderTitle ? renderTitle(ticket) : <span className="font-medium text-strong">{ticket.title}</span>

  return (
    <>
      {/* Escritorio */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-page/60">
            <tr>
              <th scope="col" className={headerCell}>Ticket</th>
              <th scope="col" className={headerCell}>Estado</th>
              <th scope="col" className={headerCell}>Prioridad</th>
              {showRequester && <th scope="col" className={headerCell}>Solicitante</th>}
              <th scope="col" className={headerCell}>Asignado a</th>
              <th scope="col" className={headerCell}>Creado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="transition-colors hover:bg-hover/60">
                <td className="max-w-[360px] px-4 py-3">
                  <div className="truncate">{title(ticket)}</div>
                  <div className="mt-0.5">
                    <CategoryLabel category={ticket.category} />
                  </div>
                </td>
                <td className="px-4 py-3"><StatusBadge status={ticket.status} /></td>
                <td className="px-4 py-3"><PriorityBadge priority={ticket.priority} /></td>
                {showRequester && (
                  <td className="max-w-[180px] px-4 py-3"><Person user={ticket.creator} emptyLabel="—" /></td>
                )}
                <td className="max-w-[180px] px-4 py-3"><Person user={ticket.assignee} emptyLabel="Sin asignar" /></td>
                <td className="px-4 py-3"><CreatedAt value={ticket.createdAt} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Móvil */}
      <ul className="divide-y divide-line md:hidden">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="space-y-2 px-4 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 text-sm">{title(ticket)}</div>
              <StatusBadge status={ticket.status} />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <PriorityBadge priority={ticket.priority} />
              <CategoryLabel category={ticket.category} />
              <CreatedAt value={ticket.createdAt} />
            </div>
            <div className="flex items-center gap-2 text-xs text-label">
              <span>Asignado a</span>
              <Person user={ticket.assignee} emptyLabel="Sin asignar" />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

// Esqueleto mientras carga el listado //
export function TicketTableSkeleton({ rows = 5 }: Readonly<{ rows?: number }>) {
  return (
    <div aria-busy="true" aria-label="Cargando tickets" className="divide-y divide-line">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex animate-pulse items-center gap-4 px-4 py-4">
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-2/5 rounded bg-hover" />
            <div className="h-3 w-20 rounded bg-hover" />
          </div>
          <div className="hidden h-5 w-20 rounded-full bg-hover sm:block" />
          <div className="hidden h-3.5 w-14 rounded bg-hover md:block" />
          <div className="hidden h-6 w-28 rounded-full bg-hover md:block" />
        </div>
      ))}
    </div>
  )
}
