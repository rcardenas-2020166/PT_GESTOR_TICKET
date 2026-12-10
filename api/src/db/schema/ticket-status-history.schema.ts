import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { user } from './auth.schema'
import { ticketStatusEnum } from './enums.schema'
import { ticket } from './ticket.schema'

// LOG DE CAMBIO DE ESTADO //
export const ticketStatusHistory = pgTable(
    'ticket_status_history', 
    {
        id : uuid('id').primaryKey().defaultRandom(),
        // borrar el historial en conjunto con el ticket //
        ticketId : uuid('ticket_id').notNull().references(() => ticket.id, { onDelete : 'cascade' }),
        // el usuario con ticket no se borra //
        changedBy : text('changed_by').notNull().references(() => user.id, { onDelete : 'restrict'}),
        fromStatus : ticketStatusEnum('from_status'),
        toStatus : ticketStatusEnum('to_status').notNull(),
        changedAt : timestamp('changed_at', { withTimezone : true }).defaultNow().notNull()
    },
    (table) => [
        index('ticket_status_history_ticket_id_changed_at_idx').on(table.ticketId, table.changedAt),
    ]
)