import { LayoutDashboard, PlusCircle, Ticket, type LucideIcon } from 'lucide-react'
import type { UserRole } from '@/features/auth/session'

export type NavItem = 
{
    to : '/dashboard' | '/tickets' | '/tickets/new',
    label : string
    icon : LucideIcon
    roles? : UserRole[]
}

export const navigation = {
    dashboard : 
    {
        to : '/dashboard', label : 'Dashboard', icon : LayoutDashboard, roles : ['agent']
    },
    tickets : 
    {
        to : '/tickets', label : 'Tickets', icon : Ticket
    },
    newTicket : 
    {
        to : '/tickets/new', label : 'Crear Ticket', icon : PlusCircle
    }
} as const satisfies Record<string, NavItem>

export const navItems: NavItem[] = 
[
    navigation.dashboard, 
    navigation.tickets, 
    navigation.newTicket
]

// visibilidad por rol
export function getNavItemsForRole(role : UserRole)
{
    return navItems.filter((item) => !item.roles || item.roles.includes(role))
}

// tickets orden específico //
export function getActiveNavPath(pathname: string) {
  const matches = navItems.filter((item) => pathname === item.to || pathname.startsWith(`${item.to}/`))
  return matches.sort((a, b) => b.to.length - a.to.length)[0]?.to
}