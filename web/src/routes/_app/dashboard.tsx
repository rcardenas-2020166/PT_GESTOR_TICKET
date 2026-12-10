import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/dashboard')({
  staticData: { title: 'Dashboard' },
  component: DashboardPage,
})

function DashboardPage() {
  return (
    <div className="rounded-xl border border-line bg-surface p-6 text-sm text-label">
      Aquí irán las métricas del dashboard.
    </div>
  )
}
