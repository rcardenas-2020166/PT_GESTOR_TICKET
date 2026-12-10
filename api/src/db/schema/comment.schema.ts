import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { user } from './auth.schema'
import { tickets } from './tickets.schema'

// Modelo para comentarios por cada ticket

export const comment = pgTable(
    'comment',
    {
        id : uuid('id').primaryKey().defaultRandom(),
        // se borra el ticket tambien los comentarios //
        ticketId : uuid('ticket_id').notNull().references(() => tickets.id, { onDelete: 'cascade' }),
        userId : text('user_id').notNull().references(() => user.id, { onDelete : 'restrict' }),
        content : text('content').notNull(),
        createdAt : timestamp('created_at', { withTimezone : true }).defaultNow().notNull()
    },
    (table) => [
        index('comment_ticket_id_created_at_idx').on(table.ticketId, table.createdAt),
    ]
)