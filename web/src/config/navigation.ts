import { LayoutDashboard, PlusCircle, Ticket, type LucideIcon } from 'lucide-react'

export type NavItem = 
{
    to : '/dashboard' | '/tickets' | '/tickets/new',
    label : string
    icon : LucideIcon
}

export const navigation = {
    dashboard : 
    {
        to : '/dashboard', label : 'Dashboard', icon : LayoutDashboard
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

// tickets orden específico //
export function getActiveNavPath(pathname: string) {
  const matches = navItems.filter((item) => pathname === item.to || pathname.startsWith(`${item.to}/`))
  return matches.sort((a, b) => b.to.length - a.to.length)[0]?.to
}