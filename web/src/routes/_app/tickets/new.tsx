import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { TicketForm, type TicketFormErrors, type TicketFormValues } from '@/features/tickets/components/ticket-form'
import { createTicket } from '@/features/tickets/ticket-api'
import { ticketFormSchema, toFieldErrors } from '@/features/tickets/ticket-schema'
import { ApiError } from '@/lib/api'
import { navigation } from '@/config/navigation'
import { toast } from 'sonner'

export const Route = createFileRoute('/_app/tickets/new')({
  component: NewTicketPage
})

function NewTicketPage() {
  const navigate = useNavigate()
  const [fieldErrors, setFieldErrors] = useState<TicketFormErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(values: TicketFormValues) {
    //validar con las mismas reglas del api //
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

    // enviar al api //
    try {
      const created = await createTicket(result.data)
      // meto toast
      toast.success('Ticket Creado', { description: result.data.title })
      // ir al detalle del ticket recién creado //
      await navigate({ to: '/tickets/$ticketId', params: { ticketId: created.id } })
    } catch (error) {
      // si el api rechaza algún campo se marca en su input //
      if (error instanceof ApiError && error.details) {
        setFieldErrors(toFieldErrors(error.details))
      }
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo crear el ticket.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader title={navigation.newTicket.label} description="Describe tu problema y el equipo de soporte lo atenderá." />
      {/* el formulario va centrado y con ancho limitado para que sea cómodo de leer */}
      <div className="mx-auto max-w-3xl">
        <TicketForm
          fieldErrors={fieldErrors}
          errorMessage={errorMessage}
          isSubmitting={isSubmitting}
          submitLabel="Crear Ticket"
          submittingLabel="Creando ..."
          onSubmit={handleSubmit}
          onCancel={() => navigate({ to: '/tickets' })}
        />
      </div>
    </>
  )
}
