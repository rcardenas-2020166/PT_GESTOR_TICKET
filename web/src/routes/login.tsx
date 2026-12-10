import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { Mail } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { authClient } from '@/lib/auth-client'
import { redirectIfAuthenticated } from '@/features/auth/session'
import { AuthCard } from '@/features/auth/components/auth-card'
import { FormAlert } from '@/components/ui/form-alert'
import { AuthField } from '@/features/auth/components/auth-field'
import { PasswordField } from '@/features/auth/components/password-field'
import { SubmitButton } from '@/components/ui/submit-button'

export const Route = createFileRoute('/login')({
  // con sesión no mostar el login
  beforeLoad : redirectIfAuthenticated,
  component: LoginPage,
})

// Traduce la respuesta de Better Auth a un mensaje útil para el usuario //
function getLoginErrorMessage(status: number) {
  if (status === 401) return 'Correo o contraseña incorrectos.'
  if (status === 429) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
  if (status >= 500) return 'El servidor no está disponible. Inténtalo más tarde.'
  return 'No pudimos iniciar sesión. Inténtalo de nuevo.'
}

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      const { error } = await authClient.signIn.email({ email, password })

      if (error) {
        setErrorMessage(getLoginErrorMessage(error.status))
        return
      }

      await navigate({ to: '/dashboard' })
    } catch {
      setErrorMessage('No se pudo conectar con el servidor. Revisa que el api esté corriendo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard 
      title="Inicia Sesión" description="Ingresa con tu correo para continuar."
      footer={
          <>
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="font-medium text-accent hover:underline">
              Regístrate
            </Link>
          </>
        }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMessage && <FormAlert message={errorMessage} />}

        <AuthField
          id="email"
          label="Correo electrónico"
          icon={Mail}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nombre@empresa.com"
        />

        <PasswordField
          id="password"
          label="Contraseña"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="********"
        />

        <SubmitButton isLoading={isSubmitting} label="Ingresar" loadingLabel="Ingresando ..." />
      </form>
    </AuthCard>
  )
}