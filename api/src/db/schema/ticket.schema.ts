import { index, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { user } from './auth.schema'
import { ticketCategoryEnum, ticketPriorityEnum, ticketStatusEnum } from './enums.schema'

export const ticket = pgTable(
    'ticket',
    {
        id : uuid('id').primaryKey().defaultRandom(),
        title : varchar('title', { length : 200}).notNull(),
        description : text('description').notNull(),
        category : ticketCategoryEnum('category').notNull(),
        priority : ticketPriorityEnum('priority').notNull(),
        status : ticketStatusEnum('status').default('open').notNull(),

        // metadatos de quien creo el ticket // // no borrarlo
        createdBy : text('created_by').notNull().references(() => user.id, { onDelete : 'restrict'}),
        // metadato a quien se asigno el ticket //
        assignedTo: text('assigned_to').references(() => user.id, { onDelete: 'set null' }),
        // metadatos de tiempo //
        createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),

        // dato de resolucion //
        resolvedAt: timestamp('resolved_at', { withTimezone: true }),
    },
    (table) => [
        index('ticket_status_idx').on(table.status),
        index('ticket_created_by_idx').on(table.createdBy),
        index('ticket_assigned_to_idx').on(table.assignedTo),
        index('ticket_created_at_idx').on(table.createdAt),
    ]
)