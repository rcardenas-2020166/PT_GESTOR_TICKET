import { createFileRoute, useNavigate, redirect } from '@tanstack/react-router'
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail, Moon, Sun } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Logo } from '../components/brand/logo'
import { useTheme } from '../hooks/use-theme'
import { authClient } from '../lib/auth-client'
import { getSessionUser } from '../lib/session'

export const Route = createFileRoute('/login')({
  // con sesión no mostar el login

  beforeLoad : async () => {
    const user = await getSessionUser()
    if (!user)
      {
        throw redirect({ to : '/dashboard'})
      }
  },
  component: LoginPage,
})

// Traduce la respuesta de Better Auth a un mensaje útil para el usuario //
function getLoginErrorMessage(status: number) {
  if (status === 401) return 'Correo o contraseña incorrectos.'
  if (status === 429) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.'
  if (status >= 500) return 'El servidor no está disponible. Inténtalo más tarde.'
  return 'No pudimos iniciar sesión. Inténtalo de nuevo.'
}

const inputClass =
  'h-11 w-full rounded-lg border border-line bg-surface pl-10 text-sm text-strong outline-none transition placeholder:text-icon focus:border-accent focus:ring-4 focus:ring-accent/15'

function LoginPage() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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

  const themeLabel = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={themeLabel}
        title={themeLabel}
        className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-lg text-icon transition-colors hover:bg-hover hover:text-strong"
      >
        {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
      </button>

      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo variant="horizontal" className="h-10 w-auto" />
        </div>

        <div className="rounded-xl border border-line bg-surface p-6 sm:p-8">
          <h1 className="text-xl font-semibold text-strong">Inicia sesión</h1>
          <p className="mt-1 text-sm text-label">Ingresa con tu correo para continuar.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-700 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium text-strong">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-icon" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nombre@empresa.com"
                  className={`${inputClass} pr-3`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium text-strong">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-icon" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className={`${inputClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-icon hover:bg-hover hover:text-strong"
                >
                  {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {isSubmitting ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
