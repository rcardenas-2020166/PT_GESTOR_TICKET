import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Mail, User } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { AuthCard } from '@/features/auth/components/auth-card'
import { AuthField } from '@/features/auth/components/auth-field'
import { FormAlert } from '@/components/ui/form-alert'
import { PasswordField } from '@/features/auth/components/password-field'
import { SubmitButton } from '@/components/ui/submit-button'
import { authClient } from '@/lib/auth-client'
import { redirectIfAuthenticated } from '@/features/auth/session'

export const Route = createFileRoute('/register')({
  beforeLoad: redirectIfAuthenticated,
  component: RegisterPage,
})

const MIN_PASSWORD_LENGTH = 8

// Valida en el navegador antes de llamar al api el api vuelve a validar igual //
function validateForm(name: string, password: string, confirmPassword: string) {
  if (name.trim().length < 2) return 'Escribe tu nombre completo.'
  if (password.length < MIN_PASSWORD_LENGTH) return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`
  if (password !== confirmPassword) return 'Las contraseñas no coinciden.'
  return null
}

// Traduce la respuesta de Better Auth a un mensaje para el usuario //
function getRegisterErrorMessage(error: { status: number; code?: string }) {
  if (error.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL') return 'Ya existe una cuenta con ese correo.'
  if (error.code === 'INVALID_EMAIL') return 'El correo no es válido.'
  if (error.code === 'PASSWORD_TOO_SHORT') return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`
  if (error.status === 429) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
  if (error.status >= 500) return 'El servidor no está disponible. Inténtalo más tarde.'
  return 'No pudimos crear tu cuenta. Inténtalo de nuevo.'
}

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

    const validationError = validateForm(name, password, confirmPassword)
    if (validationError) {
      setErrorMessage(validationError)
      return
    }

    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      // toda cuenta nueva es de empleado el rol lo decide el servidor //
      const { error } = await authClient.signUp.email({ name: name.trim(), email, password })

      if (error) {
        setErrorMessage(getRegisterErrorMessage(error))
        return
      }

      // Better Auth inicia sesión al registrarse //
      await navigate({ to: '/dashboard' })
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
      <form onSubmit={handleSubmit} className="space-y-5">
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
