import { Link, useLocation } from '@tanstack/react-router'
import { ChevronLeft, LogOut, X } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { getActiveNavPath, navItems, getNavItemsForRole } from '@/config/navigation'
import { getInitials } from '@/lib/format'
import type { UserRole } from '@/features/auth/session'

type SidebarProps = {
  isOpen: boolean
  isCollapsed: boolean
  onClose: () => void
  onToggleCollapsed: () => void
  onLogout: () => void
  user: { name: string; roleLabel: string, role : UserRole }
}

const iconButtonClass =
  'flex size-8 shrink-0 items-center justify-center rounded-lg text-icon hover:bg-hover hover:text-strong'

export function Sidebar({ isOpen, isCollapsed, onClose, onLogout, onToggleCollapsed, user }: Readonly<SidebarProps>) {
  // El modo comprimido solo aplica en escritorio (lg:); en móvil el drawer siempre va completo //
  const whenCollapsed = (classes: string) => (isCollapsed ? classes : '')

  const pathname = useLocation({ select: (location) => location.pathname })
  const activePath = getActiveNavPath(pathname)
  // luego de login register no redirigir al empleado solo agente
  const homePath = user.role === 'agent' ? '/dashboard' : '/tickets'


  return (
    <>
      {/* Fondo oscuro en móvil: al tocarlo se cierra el menú */}
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <nav
        aria-label="Navegación principal"
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col overflow-hidden border-r border-line bg-surface transition-[width,transform] duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${whenCollapsed('lg:w-[72px]')}`}
      >
        {/* Marca: logo completo expandido, solo el símbolo comprimido */}
        <div className={`flex h-16 shrink-0 items-center justify-between gap-2 border-b border-line pl-4 pr-3 ${whenCollapsed('lg:justify-center lg:px-0')}`}>
          <Link to={homePath} onClick={onClose} aria-label="Ir al dashboard" className="flex min-w-0 items-center">
            <span className={whenCollapsed('lg:hidden')}>
              <Logo variant="horizontal" className="h-10 w-auto max-w-none" />
            </span>
            <span className={`hidden ${whenCollapsed('lg:block')}`}>
              <Logo variant="icon" className="size-9" />
            </span>
          </Link>

          {/* Móvil: cerrar el drawer */}
          <button type="button" onClick={onClose} aria-label="Cerrar menú" className={`${iconButtonClass} lg:hidden`}>
            <X className="size-5" />
          </button>
        </div>

        {/* Menú */}
        <div className="min-h-0 flex-1 overflow-y-auto pb-4 pt-3">
          <h2 className={`px-5 pb-1.5 text-xs font-medium text-label ${whenCollapsed('lg:hidden')}`}>General</h2>
          <ul>
            {getNavItemsForRole(user.role).map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={onClose}
                  title={isCollapsed ? label : undefined}
                  data-active={activePath === to}
                  aria-current={activePath === to ? 'page' : undefined}
                  className={`group flex h-11 items-center gap-3 px-5 text-sm font-medium text-body transition-colors hover:bg-hover hover:text-strong data-[active=true]:bg-active data-[active=true]:font-semibold data-[active=true]:text-active-fg ${whenCollapsed('lg:justify-center lg:px-0')}`}
                >
                  <Icon className="size-5 shrink-0 text-icon group-hover:text-strong group-data-[active=true]:text-accent" />
                  <span className={`whitespace-nowrap ${whenCollapsed('lg:hidden')}`}>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Usuario */}
        <div className="border-t border-line px-4 py-3">
          <div className={`flex items-center gap-3 ${whenCollapsed('lg:flex-col lg:gap-2')}`}>
            <span
              title={isCollapsed ? `${user.name} · ${user.roleLabel}` : undefined}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-active text-[13px] font-semibold text-active-fg"
            >
              {getInitials(user.name)}
            </span>
            <div className={`flex min-w-0 flex-1 flex-col leading-tight ${whenCollapsed('lg:hidden')}`}>
              <span className="truncate text-[13px] font-semibold text-strong">{user.name}</span>
              <span className="truncate text-xs text-icon">{user.roleLabel.toUpperCase()}</span>
            </div>
            <button
              type="button"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              onClick={ onLogout }
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-icon transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Escritorio: botón circular montado sobre el borde del sidebar para comprimir / expandir */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-label={isCollapsed ? 'Expandir menú' : 'Comprimir menú'}
        aria-expanded={!isCollapsed}
        title={isCollapsed ? 'Expandir menú' : 'Comprimir menú'}
        className={`fixed top-5 z-50 hidden size-6 items-center justify-center rounded-full border border-line bg-surface text-icon shadow-sm transition-[left,color,border-color] duration-300 hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/20 lg:flex ${
          isCollapsed ? 'left-[60px]' : 'left-[260px]'
        }`}
      >
        <ChevronLeft className={`size-3.5 transition-transform duration-300 ${whenCollapsed('rotate-180')}`} strokeWidth={2.5} />
      </button>
    </>
  )
}
