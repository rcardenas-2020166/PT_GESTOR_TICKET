import type { ReactNode } from 'react'
import { UserAvatar } from '@/components/ui/user-avatar'
import { formatDateTime, formatRelativeDate } from '@/lib/format'
import type { TicketDetail, TicketUser } from '../types'
import { CategoryLabel, PriorityBadge, StatusBadge } from './ticket-badges'

// Tarjeta base de las secciones del detalle //
export function DetailCard({ title, children, actions }: Readonly<{ title?: string; children: ReactNode; actions?: ReactNode }>) {
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h3 className="text-sm font-semibold text-strong">{title}</h3>
          {actions}
        </header>
      )}
      {children}
    </section>
  )
}

// Encabezado del ticket: título, badges, quién lo reportó y la descripción //
export function TicketSummary({ ticket }: Readonly<{ ticket: TicketDetail }>) {
  return (
    <DetailCard>
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
          <CategoryLabel category={ticket.category} />
          <span className="font-mono text-xs text-label">#{ticket.id.slice(0, 8)}</span>
        </div>

        <div>
          <h2 className="text-xl font-semibold leading-snug text-strong">{ticket.title}</h2>
          <p className="mt-1 text-sm text-label">
            Reportado por <span className="font-medium text-body">{ticket.creator.name}</span>{' '}
            <time dateTime={ticket.createdAt} title={formatDateTime(ticket.createdAt)}>
              {formatRelativeDate(ticket.createdAt)}
            </time>
          </p>
        </div>

        <div className="rounded-lg border border-line bg-page/60 px-4 py-3">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-body">{ticket.description}</p>
        </div>
      </div>
    </DetailCard>
  )
}

function InfoRow({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-2.5">
      <dt className="shrink-0 text-xs font-medium text-label">{label}</dt>
      <dd className="min-w-0 text-right text-sm text-body">{children}</dd>
    </div>
  )
}

function PersonValue({ user, emptyLabel }: Readonly<{ user: TicketUser | null; emptyLabel: string }>) {
  if (!user) return <span className="text-xs italic text-label">{emptyLabel}</span>
  return (
    <span className="inline-flex max-w-full items-center gap-2">
      <UserAvatar name={user.name} />
      <span className="truncate">{user.name}</span>
    </span>
  )
}

function DateValue({ value }: Readonly<{ value: string }>) {
  return (
    <time dateTime={value} title={formatRelativeDate(value)} className="text-xs">
      {formatDateTime(value)}
    </time>
  )
}

// Panel lateral con los datos del ticket //
export function TicketInfoPanel({ ticket }: Readonly<{ ticket: TicketDetail }>) {
  return (
    <DetailCard title="Detalles">
      <dl className="divide-y divide-line py-1">
        <InfoRow label="Estado"><StatusBadge status={ticket.status} /></InfoRow>
        <InfoRow label="Prioridad"><PriorityBadge priority={ticket.priority} /></InfoRow>
        <InfoRow label="Categoría"><CategoryLabel category={ticket.category} /></InfoRow>
        <InfoRow label="Solicitante"><PersonValue user={ticket.creator} emptyLabel="—" /></InfoRow>
        <InfoRow label="Asignado a"><PersonValue user={ticket.assignee} emptyLabel="Sin asignar" /></InfoRow>
        <InfoRow label="Creado"><DateValue value={ticket.createdAt} /></InfoRow>
        <InfoRow label="Actualizado"><DateValue value={ticket.updatedAt} /></InfoRow>
        {ticket.resolvedAt && (
          <InfoRow label="Resuelto"><DateValue value={ticket.resolvedAt} /></InfoRow>
        )}
      </dl>
    </DetailCard>
  )
}

// Esqueleto de la vista de detalle mientras carga //
export function TicketDetailSkeleton() {
  const bar = 'rounded bg-hover'
  return (
    <div aria-busy="true" aria-label="Cargando ticket" className="grid animate-pulse gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-5">
        <div className="space-y-4 rounded-xl border border-line bg-surface p-6">
          <div className="flex gap-3">
            <div className={`h-5 w-20 rounded-full bg-hover`} />
            <div className={`h-5 w-14 ${bar}`} />
          </div>
          <div className={`h-6 w-3/5 ${bar}`} />
          <div className={`h-3.5 w-40 ${bar}`} />
          <div className={`h-24 w-full ${bar}`} />
        </div>
        <div className="h-48 rounded-xl border border-line bg-surface" />
      </div>
      <div className="space-y-5">
        <div className="h-72 rounded-xl border border-line bg-surface" />
        <div className="h-40 rounded-xl border border-line bg-surface" />
      </div>
    </div>
  )
}
