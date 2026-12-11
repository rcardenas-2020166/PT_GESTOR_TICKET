import { CheckCircle2, Inbox } from 'lucide-react'
import type { ReactNode } from 'react'
import { EmptyState } from '@/components/ui/empty-state'
import { UserAvatar } from '@/components/ui/user-avatar'
import { PriorityBadge, StatusBadge } from '@/features/tickets/components/ticket-badges'
import { DetailCard } from '@/features/tickets/components/ticket-detail'
import type { TicketListItem } from '@/features/tickets/types'
import { formatDateTime, formatRelativeDate } from '@/lib/format'
import type { StaleTicket } from '../types'

// cómo se pinta el título (p. ej. un <Link> al detalle) //
type RenderTitle = (ticket: { id: string; title: string }) => ReactNode

const defaultTitle: RenderTitle = (ticket) => <span className="font-medium text-strong">{ticket.title}</span>

function TimeAgo({ value }: Readonly<{ value: string }>) {
  return (
    <time dateTime={value} title={formatDateTime(value)} className="whitespace-nowrap text-xs text-label">
      {formatRelativeDate(value)}
    </time>
  )
}

// Tickets abiertos hace más de 48 h que nadie ha tomado //
export function StaleTicketsCard({
  tickets,
  renderTitle = defaultTitle,
}: Readonly<{ tickets: StaleTicket[]; renderTitle?: RenderTitle }>) {
  return (
    <DetailCard
      title="Abiertos hace más de 48 h sin asignar"
      actions={
        tickets.length > 0 && (
          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
            {tickets.length}
          </span>
        )
      }
    >
      {tickets.length === 0 ? (
        <EmptyState icon={CheckCircle2} title="Todo al día" description="No hay tickets esperando más de 48 horas." />
      ) : (
        <ul className="divide-y divide-line">
          {tickets.map((ticket) => (
            <li key={ticket.id} className="flex items-center justify-between gap-4 px-5 py-3">
              <div className="min-w-0">
                <div className="truncate text-sm">{renderTitle(ticket)}</div>
                <p className="mt-0.5 truncate text-xs text-label">Reportado por {ticket.creator.name}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <PriorityBadge priority={ticket.priority} />
                <TimeAgo value={ticket.createdAt} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </DetailCard>
  )
}

// Los 5 tickets más recientes //
export function RecentTicketsCard({
  tickets,
  renderTitle = defaultTitle,
}: Readonly<{ tickets: TicketListItem[]; renderTitle?: RenderTitle }>) {
  return (
    <DetailCard title="Tickets más recientes">
      {tickets.length === 0 ? (
        <EmptyState icon={Inbox} title="Aún no hay tickets" description="Cuando se reporte un problema aparecerá aquí." />
      ) : (
        <ul className="divide-y divide-line">
          {tickets.map((ticket) => (
            <li key={ticket.id} className="flex items-center gap-3 px-5 py-3">
              <UserAvatar name={ticket.creator.name} size="md" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm">{renderTitle(ticket)}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="truncate text-xs text-label">{ticket.creator.name}</span>
                  <TimeAgo value={ticket.createdAt} />
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <StatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </DetailCard>
  )
}
