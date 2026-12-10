import { relations } from 'drizzle-orm'
import { user } from './auth.schema'
import { comment } from './comment.schema'
import { ticketStatusHistory } from './ticket-status-history.schema'
import { ticket } from './ticket.schema'

// estas relacones para usar el with

export const ticketsRelations = relations(ticket, ({ one, many }) => ({
    creator : one( user, {
        fields : [ticket.createdBy],
        references : [user.id],
        relationName :'ticket_creator'
    }),
    assignee : one(user, {
        fields : [ticket.assignedTo],
        references : [user.id],
        relationName : 'ticket_assignee',
    }),
    comments : many(comment),
    statusHistory : many(ticketStatusHistory)
}))


export const commentRelations = relations(comment, ({ one }) => ({
    ticket : one(ticket, {
        fields : [comment.ticketId],
        references : [ticket.id]
    }),
    author : one(user , {
        fields  : [comment.userId],
        references : [user.id]
    })
}))


export const ticketStatusHistoryRelations = relations(ticketStatusHistory, ({one}) => ({
    ticket : one(ticket, {
        fields : [ticketStatusHistory.ticketId],
        references : [ticket.id]
    }),
    changedByUser : one (user, {
        fields : [ticketStatusHistory.changedBy],
        references : [user.id]
    })
}))


export const userRelations = relations(user, ({ many }) => ({
    createdTickets : many (ticket, { relationName : 'ticket_creator' }),
    assignedTickets : many(ticket, { relationName : 'ticket_assignee' })
}))