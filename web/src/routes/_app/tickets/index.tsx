import { createFileRoute, useRouter, useRouterState, Link, type ErrorComponentProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { z } from 'zod'
import { Plus, Ticket } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'
import { ErrorState } from '@/components/ui/error-state'
import { PageHeader } from '@/components/ui/page-header'
import { TicketFilters } from '@/features/tickets/components/ticket-filters'
import { TicketTable, TicketTableSkeleton } from '@/features/tickets/components/ticket-table'
import { fetchTickets } from '@/features/tickets/ticket-api'
import { buttonStyles } from '@/components/ui/button'
import { navigation } from '@/config/navigation'
import { Pagination } from '@/components/ui/pagination'


// definir schema de tickets para api query params
const ticketSearchSchema = z.object({
  status: z.enum(['open', 'in_progress', 'resolved', 'closed']).optional().catch(undefined),
  priority: z.enum(['critical', 'high', 'medium', 'low']).optional().catch(undefined),
  category: z.enum(['hardware', 'software', 'network', 'access', 'other']).optional().catch(undefined),
  search: z.string().trim().max(100).optional().catch(undefined),
  page : z.coerce.number().int().min(1).optional().catch(undefined)
})

export const Route = createFileRoute('/_app/tickets/')({
  validateSearch : ticketSearchSchema,
  // ejecutar el loader por cada filtro //
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => fetchTickets(deps),
  pendingComponent: TicketsPending,
  errorComponent: TicketsError,
  component: TicketsPage
})


function TicketLayout({ children }: Readonly<{ children : ReactNode }>)
{
  const { user } = Route.useRouteContext()
  const isAgent = user.role === 'agent'

   return (
    <>
      <PageHeader
        title={isAgent ? navigation.tickets.label : 'Mis Tickets'}
        description={isAgent ? 'Solicitudes de soporte de todo el equipo.' : 'Solicitudes de soporte que has creado.'}
        actions = {
          <Link to="/tickets/new" className={buttonStyles('primary')}>
            <Plus className='size-4'/>
            Nuevo Ticket 
          </Link>
        }
      />
      <div className="overflow-hidden rounded-xl border border-line bg-surface">{children}</div>
    </>
  )
}


function TicketsPage() {
  const { data : tickets, pagination } = Route.useLoaderData()
  const filters = Route.useSearch()
  const navigate = Route.useNavigate()
  const { user } = Route.useRouteContext()

  // agregar logica skeleton en filters
  const isLoading = useRouterState({ select: (state) => state.isLoading })

  const hasFilters = Boolean(
    filters.status || 
    filters.priority || 
    filters.category ||
    filters.search
  )

  return (
    <TicketLayout>
      <TicketFilters values={filters} onChange={(values) => navigate({ search: { ...values, page: undefined } })} />

      {/* mientras carga se muestra el esqueleto; los filtros quedan arriba sin perder el foco */}
      {isLoading ? (
        <TicketTableSkeleton />
      ) : (
        <>
          {tickets.length > 0 && (
            <TicketTable
              tickets={tickets}
              showRequester={user.role === 'agent'}
              renderTitle={(ticket) => (
                <Link
                  to="/tickets/$ticketId"
                  params={{ ticketId: ticket.id }}
                  className="font-medium text-strong hover:text-accent hover:underline"
                >
                  {ticket.title}
                </Link>
              )}
            />
          )}
          <Pagination
            page={pagination.page}
            pageSize={pagination.pageSize}
            total={pagination.total}
            totalPages={pagination.totalPages}
            itemLabel="tickets"
            onPageChange={(page) => navigate({ search: (previous) => ({ ...previous, page }) })}
          />

          {tickets.length === 0 && hasFilters && (
            <EmptyState
              icon={Ticket}
              title="No hay tickets con estos filtros"
              description="Prueba con otros filtros o límpialos para ver todos."
            />
          )}

          {tickets.length === 0 && !hasFilters && (
            <EmptyState
              icon={Ticket}
              title="Aún no hay tickets" description="Cuando se reporte un problema aparecerá aquí."
            />
          )}
        </>
      )}
    </TicketLayout>
  )
}


function TicketsPending()
{
  return(
    <TicketLayout>
      <TicketTableSkeleton />
    </TicketLayout>
  )
}


function TicketsError({ error }: Readonly<ErrorComponentProps>) 
{
  const router = useRouter()
    return (
    <TicketLayout>
      <ErrorState
        message={error instanceof Error ? error.message : 'Error desconocido'}
        onRetry={() => router.invalidate()}
      />
    </TicketLayout>
  )
}
