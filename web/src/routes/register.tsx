import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Mail, User } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { AuthCard } from '@/features/auth/components/auth-card'
import { AuthField } from '@/features/auth/components/auth-field'
import { FormAlert } from '@/components/ui/form-alert'
import { PasswordField } from '@/features/auth/components/password-field'
import { SubmitButton } from '@/components/ui/submit-button'
import { authClient } from '@/lib/auth-client'
import { getAuthErrorField, getAuthErrorMessage } from '@/features/auth/auth-errors'
import { getFieldErrors, MIN_PASSWORD_LENGTH, registerSchema, type FieldErrors } from '@/features/auth/auth-schemas'

type RegisterFields = { name: string; email: string; password: string; confirmPassword: string }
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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<RegisterFields>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // al escribir en un campo se borra su error //
  function clearFieldError(field: keyof RegisterFields) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    
    // valida en el navegador con las mismas reglas del servidor //
    const result = registerSchema.safeParse({ name, email, password, confirmPassword })
    if (!result.success) {
      setFieldErrors(getFieldErrors(result.error))
      setErrorMessage('Revisa los campos marcados.')
      return
    }

    setFieldErrors({})
    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      // toda cuenta nueva es de empleado, el rol lo decide el servidor //
      const { name: validName, email: validEmail, password: validPassword } = result.data
      const { data, error } = await authClient.signUp.email({ name: validName, email: validEmail, password: validPassword })

      if (error) {
        // si el error es de un campo concreto también se marca en ese input //
        const field = getAuthErrorField(error)
        if (field) setFieldErrors({ [field]: getAuthErrorMessage(error) })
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
          error={fieldErrors.name}
          onChange={(event) => {
            setName(event.target.value)
            clearFieldError('name')
          }}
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
          error={fieldErrors.email}
          onChange={(event) => {
            setEmail(event.target.value)
            clearFieldError('email')
          }}
          placeholder="nombre@empresa.com"
        />

        <PasswordField
          id="password"
          label="Contraseña"
          required
          minLength={MIN_PASSWORD_LENGTH}
          autoComplete="new-password"
          value={password}
          error={fieldErrors.password}
          onChange={(event) => {
            setPassword(event.target.value)
            clearFieldError('password')
          }}
          placeholder="********"
          hint={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres.`}
        />

        <PasswordField
          id="confirm-password"
          label="Confirmar Contraseña"
          required
          autoComplete="new-password"
          value={confirmPassword}
          error={fieldErrors.confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value)
            clearFieldError('confirmPassword')
          }}
          placeholder="********"
        />

        <SubmitButton isLoading={isSubmitting} label="Crear Cuenta" loadingLabel="Creando Cuenta ..." />
      </form>
    </AuthCard>
  )
}
