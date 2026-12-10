import { Link } from '@tanstack/react-router'
import { LayoutDashboard, LogOut, Ticket, X, type LucideIcon } from 'lucide-react'

type NavItem = {
  to: '/dashboard' | '/tickets'
  label: string
  icon: LucideIcon
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tickets', label: 'Tickets', icon: Ticket },
]

type SidebarProps = {
  isOpen: boolean
  onClose: () => void
  user: { name: string; roleLabel: string }
}

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('')
}

export function Sidebar({ isOpen, onClose, user }: SidebarProps) {
  return (
    <>
      {/* Fondo oscuro en móvil: al tocarlo se cierra el menú */}
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <nav
        aria-label="Navegación principal"
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-line bg-surface transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Marca */}
        <div className="relative flex h-16 shrink-0 items-center border-b border-line px-5">
          <Link to="/dashboard" onClick={onClose} className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-white">
              <Ticket className="size-4" />
            </span>
            <span className="text-[15px] font-semibold text-strong">Soporte TI</span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú"
            className="absolute right-3 flex size-8 items-center justify-center rounded-lg text-icon hover:bg-hover hover:text-strong lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Menú */}
        <div className="min-h-0 flex-1 overflow-y-auto pb-4">
          <h2 className="px-5 pb-1.5 pt-3 text-xs font-medium text-label">General</h2>
          <ul>
            {navItems.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={onClose}
                  className="group flex h-11 items-center gap-3 px-5 text-sm font-medium text-body transition-colors hover:bg-hover hover:text-strong data-[status=active]:bg-active data-[status=active]:font-semibold data-[status=active]:text-active-fg"
                >
                  <Icon className="size-5 shrink-0 text-icon group-hover:text-strong group-data-[status=active]:text-accent" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Usuario */}
        <div className="border-t border-line px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-active text-[13px] font-semibold text-active-fg">
              {getInitials(user.name)}
            </span>
            <div className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate text-[13px] font-semibold text-strong">{user.name}</span>
              <span className="truncate text-xs text-icon">{user.roleLabel}</span>
            </div>
            <button
              type="button"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-icon transition-colors hover:bg-red-500/10 hover:text-red-600"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </nav>
    </>
  )
}
