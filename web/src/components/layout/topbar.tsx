import { useMatches } from '@tanstack/react-router'
import { Menu, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/use-theme'

type TopbarProps = {
  onOpenSidebar: () => void
}

const iconButtonClass =
  'flex size-9 shrink-0 items-center justify-center rounded-lg text-icon transition-colors hover:bg-hover hover:text-strong'

export function Topbar({ onOpenSidebar }: Readonly<TopbarProps>) {
  const { theme, toggleTheme } = useTheme()

  // título de la ruta activa más profunda que declare staticData.title //
  const matches = useMatches()
  const title = matches.findLast((match) => match.staticData.title)?.staticData.title

  const themeLabel = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
      {/* Móvil: abre el sidebar */}
      <button type="button" onClick={onOpenSidebar} aria-label="Abrir menú" className={`${iconButtonClass} lg:hidden`}>
        <Menu className="size-5" />
      </button>

      <h1 className="truncate text-base font-semibold text-strong">{title}</h1>

      <div className="ml-auto flex items-center gap-2">
        <button type="button" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel} className={iconButtonClass}>
          {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
      </div>
    </header>
  )
}
