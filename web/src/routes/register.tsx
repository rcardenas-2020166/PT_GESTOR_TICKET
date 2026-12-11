import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Mail, User } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { AuthCard } from '@/features/auth/components/auth-card'
import { AuthField } from '@/features/auth/components/auth-field'
import { FormAlert } from '@/components/ui/form-alert'
import { PasswordField } from '@/features/auth/components/password-field'
import { SubmitButton } from '@/components/ui/submit-button'
import { authClient } from '@/lib/auth-client'
import { getAuthErrorMessage } from '@/features/auth/auth-errors'
import { getFirstIssueMessage, MIN_PASSWORD_LENGTH, registerSchema } from '@/features/auth/auth-schemas'
import { getHomePath, redirectIfAuthenticated } from '@/features/auth/guard'

export const Route = createFileRoute('/register')({
  beforeLoad: redirectIfAuthenticated,
  component: RegisterPage,
})

function RegisterPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    
    // valida en el navegador con las mismas reglas del servidor //
    const result = registerSchema.safeParse({ name, email, password, confirmPassword })
    if (!result.success) {
      setErrorMessage(getFirstIssueMessage(result.error))
      return
    }

    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      // toda cuenta nueva es de empleado, el rol lo decide el servidor //
      const { name: validName, email: validEmail, password: validPassword } = result.data
      const { data, error } = await authClient.signUp.email({ name: validName, email: validEmail, password: validPassword })

      if (error) {
        setErrorMessage(getAuthErrorMessage(error))
        return
      }

      // Better Auth inicia sesión al registrarse //
      await navigate({ to: getHomePath(data.user.role) })
    } catch {
      setErrorMessage('No se pudo conectar con el servidor. Revisa que el api esté corriendo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Crea tu Cuenta"
      description="Regístrate para ingresar."
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Inicia sesión
          </Link>
        </>
      }
    >
      {/* noValidate: los mensajes salen de zod, en español y en la misma alerta */}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {errorMessage && <FormAlert message={errorMessage} />}

        <AuthField
          id="name"
          label="Nombre Completo"
          icon={User}
          type="text"
          required
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nombre y apellido"
        />

        <AuthField
          id="email"
          label="Correo Electrónico"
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
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="********"
          hint={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres.`}
        />

        <PasswordField
          id="confirm-password"
          label="Confirmar Contraseña"
          required
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="********"
        />

        <SubmitButton isLoading={isSubmitting} label="Crear Cuenta" loadingLabel="Creando Cuenta ..." />
      </form>
    </AuthCard>
  )
}
