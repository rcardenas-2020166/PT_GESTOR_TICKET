// Tipos del frontend para tickets: reflejan lo que responde el api //

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
export type TicketPriority = 'critical' | 'high' | 'medium' | 'low'
export type TicketCategory = 'hardware' | 'software' | 'network' | 'access' | 'other'

// Usuario resumido que el api incluye dentro de un ticket (creator / assignee) //
export type TicketUser = {
  id: string
  name: string
  role: 'employee' | 'agent'
}

// Un elemento de GET /api/tickets //
export type TicketListItem = {
  id: string
  title: string
  description: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  createdBy: string
  assignedTo: string | null
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
  creator: TicketUser
  assignee: TicketUser | null
}

// Filtros del listado (todos opcionales) //
export type TicketFilterValues = {
  status?: TicketStatus
  priority?: TicketPriority
  category?: TicketCategory
}
