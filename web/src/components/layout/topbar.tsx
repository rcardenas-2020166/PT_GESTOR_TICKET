import { useMatches } from '@tanstack/react-router'
import { Menu } from 'lucide-react'

type TopbarProps = {
  onOpenSidebar: () => void
}

export function Topbar({ onOpenSidebar }: TopbarProps) {
  // título de la ruta activa más profunda que declare staticData.title //
  const matches = useMatches()
  const title = matches.findLast((match) => match.staticData.title)?.staticData.title

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Abrir menú"
        className="flex size-9 items-center justify-center rounded-lg text-icon hover:bg-hover hover:text-strong lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      <h1 className="truncate text-base font-semibold text-strong">{title}</h1>
    </header>
  )
}
