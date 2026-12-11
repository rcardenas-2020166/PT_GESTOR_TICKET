import type { TicketListItem, TicketPriority, TicketStatus, TicketUser } from '@/features/tickets/types'

// Ticket abierto hace más de 48 h sin asignar //
export type StaleTicket = {
  id: string
  title: string
  priority: TicketPriority
  createdAt: string
  creator: TicketUser
}

// GET /api/dashboard //
export type DashboardData = {
  byStatus: Record<TicketStatus, number>
  byPriority: Record<TicketPriority, number>
  // null si todavía no hay tickets resueltos //
  averageResolutionHours: number | null
  staleUnassigned: { count: number; tickets: StaleTicket[] }
  recentTickets: TicketListItem[]
}
