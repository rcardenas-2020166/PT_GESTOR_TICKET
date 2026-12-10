import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">Iniciar sesión</h1>
      <Link to="/" className="text-blue-600 underline">
        Volver al inicio
      </Link>
    </main>
  )
}