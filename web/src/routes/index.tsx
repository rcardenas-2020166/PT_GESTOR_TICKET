import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold text-blue-600">Tickets de soporte</h1>
      <Link to="/login" className="text-blue-600 underline">
        Ir a iniciar sesión
      </Link>
    </main>
  )
}