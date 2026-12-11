import { createFileRoute, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useState } from 'react'
import { ErrorState } from '@/components/ui/error-state'
import { PageHeader } from '@/components/ui/page-header'
import { TicketActions } from '@/features/tickets/components/ticket-actions'
import { TicketDetailSkeleton, TicketInfoPanel, TicketSummary } from '@/features/tickets/components/ticket-detail'
import { TicketHistory } from '@/features/tickets/components/ticket-history'
import { assignTicket, changeTicketStatus, fetchAssignableAgents, fetchTicket } from '@/features/tickets/ticket-api'
import { getNextStatus } from '@/features/tickets/ticket-status'
import type { TicketStatus } from '@/features/tickets/types'

export const Route = createFileRoute('/_app/tickets/$ticketId')({
  // el ticket y si es agente la lista de agentes se piden en paralelo //
  loader: async ({ params, context }) => {
    const isAgent = context.user.role === 'agent'
    const [ticket, agents] = await Promise.all([
      fetchTicket(params.ticketId),
      isAgent ? fetchAssignableAgents() : Promise.resolve([]),
    ])
    return { ticket, agents }
  },
  pendingComponent: TicketDetailPending,
  errorComponent: TicketDetailError,
  component: TicketDetailPage,
})

function TicketDetailPage() {
  const { ticket, agents } = Route.useLoaderData()
  const { user } = Route.useRouteContext()
  const router = useRouter()

  const [isBusy, setIsBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function runAction(action: () => Promise<void>) {
    setIsBusy(true)
    setActionError(null)
    try {
      await action()
      await router.invalidate()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo completar la acción.')
    } finally {
      setIsBusy(false)
    }
  }

  const isAgent = user.role === 'agent'

  return (
    <>
      <PageHeader title="Detalle del ticket" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <TicketSummary ticket={ticket} />
        </div>

        <div className="space-y-5">
          {isAgent && (
            <TicketActions
              status={ticket.status}
              assignee={ticket.assignee}
              currentUserId={user.id}
              agents={agents}
              nextStatus={getNextStatus(ticket.status)}
              isBusy={isBusy}
              errorMessage={actionError}
              onAssign={(agentId) => runAction(() => assignTicket(ticket.id, agentId))}
              onChangeStatus={(status: TicketStatus) => runAction(() => changeTicketStatus(ticket.id, status))}
            />
          )}
          <TicketInfoPanel ticket={ticket} />
          <TicketHistory history={ticket.statusHistory} />
        </div>
      </div>
    </>
  )
}

function TicketDetailPending() {
  return (
    <>
      <PageHeader title="Detalle del ticket" />
      <TicketDetailSkeleton />
    </>
  )
}

function TicketDetailError({ error }: Readonly<ErrorComponentProps>) {
  const router = useRouter()
  return (
    <>
      <PageHeader title="Detalle del ticket" />
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <ErrorState
          message={error instanceof Error ? error.message : 'Error desconocido'}
          onRetry={() => router.invalidate()}
        />
      </div>
    </>
  )
}
