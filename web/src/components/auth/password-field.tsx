import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState } from 'react'
import { AuthField, type AuthFieldProps } from './auth-field'

type PasswordFieldProps = Omit<AuthFieldProps, 'icon' | 'type' | 'trailing'>

// Campo de pass con botón para mostrarla u ocultarla //
export function PasswordField(props: Readonly<PasswordFieldProps>) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <AuthField
      {...props}
      icon={Lock}
      type={isVisible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setIsVisible((current) => !current)}
          aria-label={isVisible ? 'Ocultar Contraseña' : 'Mostrar Contraseña'}
          className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-icon hover:bg-hover hover:text-strong"
        >
          {isVisible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
        </button>
      }
    />
  )
}
