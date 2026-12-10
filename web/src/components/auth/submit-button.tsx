import { Loader2 } from 'lucide-react'

type SubmitButtonProps = {
  isLoading: boolean
  label: string
  loadingLabel: string
}

// Botón principal de los formularios de autenticación, con estado de carga //
export function SubmitButton({ isLoading, label, loadingLabel }: Readonly<SubmitButtonProps>) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {isLoading && <Loader2 className="size-4 animate-spin" />}
      {isLoading ? loadingLabel : label}
    </button>
  )
}
