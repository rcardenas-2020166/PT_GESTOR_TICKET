import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { Mail } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { authClient } from '@/lib/auth-client'
import { AuthCard } from '@/features/auth/components/auth-card'
import { FormAlert } from '@/components/ui/form-alert'
import { AuthField } from '@/features/auth/components/auth-field'
import { PasswordField } from '@/features/auth/components/password-field'
import { SubmitButton } from '@/components/ui/submit-button'
import { getAuthErrorMessage } from '@/features/auth/auth-errors'
import { getFirstIssueMessage, loginSchema } from '@/features/auth/auth-schemas'
import { getHomePath, redirectIfAuthenticated } from '@/features/auth/guard'

export const Route = createFileRoute('/login')({
  // con sesión no mostar el login
  beforeLoad : redirectIfAuthenticated,
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    // valida en el navegador con las mismas reglas del servidor //
    const result = loginSchema.safeParse({ email, password })
    if (!result.success) {
      setErrorMessage(getFirstIssueMessage(result.error))
      return
    }

    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      const { data, error } = await authClient.signIn.email(result.data)

      if (error) {
        setErrorMessage(getAuthErrorMessage(error))
        return
      }

      await navigate({ to : getHomePath(data.user.role)})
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
      {/* noValidate: los mensajes salen de zod, en español y en la misma alerta */}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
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