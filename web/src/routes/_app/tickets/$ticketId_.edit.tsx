import { createFileRoute, redirect, useNavigate, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { ErrorState } from '@/components/ui/error-state'
import { PageHeader } from '@/components/ui/page-header'
import { TicketForm, type TicketFormErrors, type TicketFormValues } from '@/features/tickets/components/ticket-form'
import { fetchTicket, updateTicket } from '@/features/tickets/ticket-api'
import { ticketFormSchema, toFieldErrors } from '@/features/tickets/ticket-schema'
import { canEditTicket } from '@/features/tickets/ticket-status'
import { ApiError } from '@/lib/api'

// el guion bajo de $ticketId_ evita que se anide//
export const Route = createFileRoute('/_app/tickets/$ticketId_/edit')({
  loader: async ({ params, context }) => {
    const ticket = await fetchTicket(params.ticketId)
    // si no lo puede editar vuelve al detalle el api también lo rechaza //
    if (!canEditTicket(ticket, context.user.id)) {
      throw redirect({ to: '/tickets/$ticketId', params: { ticketId: ticket.id } })
    }
    return ticket
  },
  pendingComponent: EditTicketPending,
  errorComponent: EditTicketError,
  component: EditTicketPage,
})

function EditTicketHeader() {
  return <PageHeader title="Editar ticket" description="Corrige los datos mientras el ticket sigue abierto." />
}

function EditTicketPage() {
  const ticket = Route.useLoaderData()
  const navigate = useNavigate()
  const [fieldErrors, setFieldErrors] = useState<TicketFormErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const goToDetail = () => navigate({ to: '/tickets/$ticketId', params: { ticketId: ticket.id } })

  async function handleSubmit(values: TicketFormValues) {
    // validar con las mismas reglas del api //
    const result = ticketFormSchema.safeParse(values)
    if (!result.success) {
      setFieldErrors(
        toFieldErrors(result.error.issues.map((issue) => ({ field: String(issue.path[0]), message: issue.message }))),
      )
      setErrorMessage('Revisa los campos marcados.')
      return
    }

    setFieldErrors({})
    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      await updateTicket(ticket.id, result.data)
      toast.success('Ticket actualizado', { description: result.data.title })
      await goToDetail()
    } catch (error) {
      // si el api rechaza algún campo se marca en su input //
      if (error instanceof ApiError && error.details) {
        setFieldErrors(toFieldErrors(error.details))
      }
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo actualizar el ticket.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <EditTicketHeader />
      <div className="mx-auto max-w-3xl">
        <TicketForm
          initialValues={{
            title: ticket.title,
            description: ticket.description,
            category: ticket.category,
            priority: ticket.priority,
          }}
          fieldErrors={fieldErrors}
          errorMessage={errorMessage}
          isSubmitting={isSubmitting}
          submitLabel="Guardar cambios"
          submittingLabel="Guardando ..."
          onSubmit={handleSubmit}
          onCancel={goToDetail}
        />
      </div>
    </>
  )
}

function EditTicketPending() {
  return (
    <>
      <EditTicketHeader />
      <div className="mx-auto h-96 max-w-3xl animate-pulse rounded-xl border border-line bg-surface" aria-busy="true" aria-label="Cargando ticket" />
    </>
  )
}

function EditTicketError({ error }: Readonly<ErrorComponentProps>) {
  const router = useRouter()
  return (
    <>
      <EditTicketHeader />
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <ErrorState
          message={error instanceof Error ? error.message : 'Error desconocido'}
          onRetry={() => router.invalidate()}
        />
      </div>
    </>
  )
}
