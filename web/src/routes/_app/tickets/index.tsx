import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/tickets/')({
  staticData: { title: 'Tickets' },
  component: TicketsPage,
})

function TicketsPage() {
  return (
    <div className="rounded-xl border border-line bg-surface p-6 text-sm text-label">
      Aquí irá el listado de tickets con filtros.
    </div>
  )
}
