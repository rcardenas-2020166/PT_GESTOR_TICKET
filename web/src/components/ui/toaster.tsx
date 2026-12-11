import { CheckCircle2, XCircle } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Toaster as Sonner } from 'sonner'

// Notificaciones con color sólido por tipo: verde para éxito y rojo para error, con texto blanco //
const solidColors = {
  '--success-bg': '#059669',
  '--success-border': '#059669',
  '--success-text': '#ffffff',
  '--error-bg': '#dc2626',
  '--error-border': '#dc2626',
  '--error-text': '#ffffff',
} as CSSProperties

export function Toaster() {
  return (
    <Sonner
      position="top-right"
      // deja libre el topbar (h-16) //
      offset={{ top: 76 }}
      richColors
      closeButton
      duration={4000}
      style={solidColors}
      icons={{
        success: <CheckCircle2 className="size-[18px]" />,
        error: <XCircle className="size-[18px]" />,
      }}
      toastOptions={{
        classNames: {
          // espacio a la derecha para la X //
          toast: '!pr-10',
          // X blanca dentro del toast, a la derecha y del mismo color que el texto //
          closeButton:
            '!left-auto !right-2 !top-1/2 !-translate-y-1/2 !translate-x-0 !size-7 !rounded-md !border-0 !bg-transparent !text-white hover:!bg-white/20 [&>svg]:!size-4',
        },
      }}
    />
  )
}