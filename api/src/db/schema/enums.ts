import { pgEnum } from 'drizzle-orm/pg-core'

// Enumerador de roles de usuario //
export const userRoleEnum = pgEnum('user_role', ['employee', 'agent'])

// Enumerador de categorías que puede tener un ticket //
export const ticketCategoryEnum = pgEnum('ticket_category',
    [
        'hardware',
        'software',
        'network',
        'access',
        'other'
    ]
)

// Enumerador de la prioridad que tiene el ticket //
export const ticketPriorityEnum = pgEnum('ticket_priority', 
    [
        'critical',
        'high',
        'medium',
        'low'
    ]
)

// Enumerador del estado que tiene el ticket //
export const ticketStatusEnum  = pgEnum('ticket_status', 
    [
        'open',
        'in_progress',
        'resolved',
        'closed',
    ]
)

// Diseño de Tipos derivados de los enums
export type UserRole = (typeof userRoleEnum.enumValues)[number]
export type TicketCategory = (typeof ticketCategoryEnum.enumValues)[number]
export type TicketPriority = (typeof ticketPriorityEnum.enumValues)[number]
export type TicketStatus = (typeof ticketStatusEnum.enumValues)[number]