import { createFileRoute, Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { AlertTriangle, CheckCircle2, Clock, Inbox } from 'lucide-react'
import { ErrorState } from '@/components/ui/error-state'
import { PageHeader } from '@/components/ui/page-header'
import { navigation } from '@/config/navigation'
import { requireRole } from '@/features/auth/guard'
import { BreakdownCard } from '@/features/dashboard/components/breakdown-card'
import { DashboardSkeleton } from '@/features/dashboard/components/dashboard-skeleton'
import { KpiCard } from '@/features/dashboard/components/kpi-card'
import { RecentTicketsCard, StaleTicketsCard } from '@/features/dashboard/components/ticket-list-cards'
import { fetchDashboard } from '@/features/dashboard/dashboard-api'
import { priorityList, priorityOptions, statusList, statusOptions } from '@/features/tickets/ticket-labels'
import { formatDuration } from '@/lib/format'

export const Route = createFileRoute('/_app/dashboard')({
  // guard: solo agentes (el api también responde 403) //
  beforeLoad: requireRole('agent'),
  loader: () => fetchDashboard(),
  pendingComponent: DashboardPending,
  errorComponent: DashboardError,
  component: DashboardPage,
})

function DashboardHeader() {
  return <PageHeader title={navigation.dashboard.label} description="Resumen del estado del soporte." />
}

// el título de cada ticket lleva a su detalle //
function TicketLink({ ticket }: Readonly<{ ticket: { id: string; title: string } }>) {
  return (
    <Link
      to="/tickets/$ticketId"
      params={{ ticketId: ticket.id }}
      className="font-medium text-strong hover:text-accent hover:underline"
    >
      {ticket.title}
    </Link>
  )
}

function DashboardPage() {
  const dashboard = Route.useLoaderData()
  const { byStatus, byPriority, averageResolutionHours, staleUnassigned, recentTickets } = dashboard

  // KPIs derivados de los conteos //
  const total = statusList.reduce((sum, status) => sum + byStatus[status], 0)
  const pending = byStatus.open + byStatus.in_progress
  const hasStale = staleUnassigned.count > 0

  // filas de las barras: etiqueta y color salen de ticket-labels //
  const statusItems = statusList.map((status) => ({
    key: status,
    label: statusOptions[status].label,
    value: byStatus[status],
    barClassName: statusOptions[status].dotClassName,
  }))
  const priorityItems = priorityList.map((priority) => ({
    key: priority,
    label: priorityOptions[priority].label,
    value: byPriority[priority],
    barClassName: `bg-current ${priorityOptions[priority].className}`,
  }))

  return (
    <>
      <DashboardHeader />
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Tickets totales" value={String(total)} hint="Todos los tickets registrados" icon={Inbox} />
          <KpiCard label="Pendientes" value={String(pending)} hint="Abiertos y en progreso" icon={Clock} />
          <KpiCard
            label="Tiempo promedio de resolución"
            value={averageResolutionHours === null ? '—' : formatDuration(averageResolutionHours)}
            hint={averageResolutionHours === null ? 'Aún no hay tickets resueltos' : 'De abierto a resuelto'}
            icon={CheckCircle2}
          />
          <KpiCard
            label="Sin asignar +48 h"
            value={String(staleUnassigned.count)}
            hint={hasStale ? 'Requieren atención' : 'Todo al día'}
            icon={AlertTriangle}
            tone={hasStale ? 'warning' : 'default'}
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <BreakdownCard title="Tickets por estado" items={statusItems} />
          <BreakdownCard title="Tickets por prioridad" items={priorityItems} />
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <StaleTicketsCard tickets={staleUnassigned.tickets} renderTitle={(ticket) => <TicketLink ticket={ticket} />} />
          <RecentTicketsCard tickets={recentTickets} renderTitle={(ticket) => <TicketLink ticket={ticket} />} />
        </div>
      </div>
    </>
  )
}

// mientras cargan las métricas //
function DashboardPending() {
  return (
    <>
      <DashboardHeader />
      <DashboardSkeleton />
    </>
  )
}

// si el api falla reintentar //
function DashboardError({ error }: Readonly<ErrorComponentProps>) {
  const router = useRouter()
  return (
    <>
      <DashboardHeader />
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <ErrorState
          message={error instanceof Error ? error.message : 'Error desconocido'}
          onRetry={() => router.invalidate()}
        />
      </div>
    </>
  )
}
