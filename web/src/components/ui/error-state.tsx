import { AlertTriangle, RotateCw } from 'lucide-react'
import { Button } from './button'

type ErrorStateProps = {
  title?: string
  message: string
  onRetry?: () => void
}

// Error al cargar datos, con opción de reintentar //
export function ErrorState({ title = 'No pudimos cargar la información', message, onRetry }: Readonly<ErrorStateProps>) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-red-500/10 text-red-600 dark:text-red-400">
        <AlertTriangle className="size-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-strong">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-label">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-4">
          <RotateCw className="size-4" />
          Reintentar
        </Button>
      )}
    </div>
  )
}
