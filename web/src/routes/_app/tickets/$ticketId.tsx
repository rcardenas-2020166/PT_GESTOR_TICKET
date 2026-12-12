import { createFileRoute, Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ErrorState } from '@/components/ui/error-state'
import { PageHeader } from '@/components/ui/page-header'
import { TicketActions } from '@/features/tickets/components/ticket-actions'
import { TicketDetailSkeleton, TicketInfoPanel, TicketSummary } from '@/features/tickets/components/ticket-detail'
import { TicketHistory } from '@/features/tickets/components/ticket-history'
import { assignTicket, changeTicketStatus, fetchAssignableAgents, fetchTicket, addComment } from '@/features/tickets/ticket-api'
import { canEditTicket, getNextStatus } from '@/features/tickets/ticket-status'
import { buttonStyles } from '@/components/ui/button'
import type { TicketStatus } from '@/features/tickets/types'
import { TicketComments } from '@/features/tickets/components/ticket-comments'

const statusToastMessages: Record<TicketStatus, string> = {
  open: 'Ticket reabierto',
  in_progress: 'Ticket en Progreso',
  resolved: 'Ticket Resuelto',
  closed: 'Ticket Cerrado',
}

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

  async function runAction(action: () => Promise<void>, successMessage : string) {
    setIsBusy(true)
    setActionError(null)
    try {
      await action()
      await router.invalidate()
      toast.success(successMessage)
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo completar la acción.')
    } finally {
      setIsBusy(false)
    }
  }

  const isAgent = user.role === 'agent'

  // comentarios solo el creador o el agente asignado //
  const [isCommenting, setIsCommenting] = useState(false)
  const [commentError, setCommentError] = useState<string | null>(null)

  const isParticipant = user.id === ticket.createdBy || user.id === ticket.assignedTo
  const isClosed = ticket.status === 'closed'
  const canComment = isParticipant && !isClosed

  const commentDisabledReason = isClosed
    ? 'El ticket está cerrado ya no se puede comentar.'
    : 'Solo quien creó el ticket o el agente asignado pueden comentar.'

  async function handleComment(content: string) {
      setIsCommenting(true)
      setCommentError(null)
      try {
        await addComment(ticket.id, content)
        await router.invalidate()
        toast.success('Comentario Registrado')
        return true
      } catch (error) {
        setCommentError(error instanceof Error ? error.message : 'No se pudo enviar el comentario.')
        return false
      } finally {
        setIsCommenting(false)
      }
    }

  return (
    <>
      <PageHeader
        title="Detalle del ticket"
        description='Historial y Comentarios del Ticket'
        actions={
          canEditTicket(ticket, user.id) && (
            <Link to="/tickets/$ticketId/edit" params={{ ticketId: ticket.id }} className={buttonStyles('secondary')}>
              <Pencil className="size-4" />
              Editar
            </Link>
          )
        }
      />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <TicketSummary ticket={ticket} />
          <TicketComments
            comments={ticket.comments}
            canComment={canComment}
            disabledReason={commentDisabledReason}
            isSubmitting={isCommenting}
            errorMessage={commentError}
            onSubmit={handleComment}
          />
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
              onAssign={(agentId) =>
                runAction(() => assignTicket(ticket.id, agentId), agentId ? 'Ticket asignado' : 'Te asignaste el ticket')
              }
              onChangeStatus={(status: TicketStatus) =>
                runAction(() => changeTicketStatus(ticket.id, status), statusToastMessages[status])
              }            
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
