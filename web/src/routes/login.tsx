import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { Mail } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { authClient } from '@/lib/auth-client'
import { AuthCard } from '@/features/auth/components/auth-card'
import { FormAlert } from '@/components/ui/form-alert'
import { AuthField } from '@/features/auth/components/auth-field'
import { PasswordField } from '@/features/auth/components/password-field'
import { SubmitButton } from '@/components/ui/submit-button'
import { getAuthErrorField, getAuthErrorMessage } from '@/features/auth/auth-errors'
import { getFieldErrors, loginSchema, type FieldErrors } from '@/features/auth/auth-schemas'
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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<{ email: string; password: string }>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    // valida en el navegador con las mismas reglas del servidor //
    const result = loginSchema.safeParse({ email, password })
    if (!result.success) {
      setFieldErrors(getFieldErrors(result.error))
      setErrorMessage('Revisa los campos marcados.')
      return
    }

    setFieldErrors({})
    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      const { data, error } = await authClient.signIn.email(result.data)

      if (error) {
        // si el error es de un campo concreto también se marca en ese input //
        const field = getAuthErrorField(error)
        if (field) setFieldErrors({ [field]: getAuthErrorMessage(error) })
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
          error={fieldErrors.email}
          onChange={(event) => {
            setEmail(event.target.value)
            setFieldErrors((current) => ({ ...current, email: undefined }))
          }}
          placeholder="nombre@empresa.com"
        />

        <PasswordField
          id="password"
          label="Contraseña"
          required
          autoComplete="current-password"
          value={password}
          error={fieldErrors.password}
          onChange={(event) => {
            setPassword(event.target.value)
            setFieldErrors((current) => ({ ...current, password: undefined }))
          }}
          placeholder="********"
        />

        <SubmitButton isLoading={isSubmitting} label="Ingresar" loadingLabel="Ingresando ..." />
      </form>
    </AuthCard>
  )
}