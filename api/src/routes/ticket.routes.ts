import { Hono } from 'hono';
import { requireAuth } from '../middleware/require-auth';
import { requireRole } from '../middleware/require-role';
import { validate } from '../middleware/validate';
import {
    assignTicket,
    changeTicketStatus,
    createTicket,
    getTicketDetail,
    listTickets,
    updateTicket
} from '../services/ticket.service'
import type { AppEnv } from '../types'
import { assignTicketSchema, changeTicketStatusSchema, createTicketSchema, listTicketQuerySchema, ticketIdParamSchema, updateTicketSchema } from '../validators/ticket.validator';
import { addComment } from '../services/comment.service';
import { createCommentSchema } from '../validators/comment.validator';

export const ticketRoutes = new Hono<AppEnv>()
// requiere tener una session activa
ticketRoutes.use(requireAuth)

// get de tickets //
ticketRoutes.get('/', validate('query', listTicketQuerySchema), async (c) => {
    // cambio para retornar la arquitectura de una vez 
    const resultTickets = await listTickets(c.get('user'), c.req.valid('query'))
    return c.json(resultTickets)
})

// crear //
ticketRoutes.post('/', validate('json', createTicketSchema), async (c) => {
    const created = await createTicket(c.get('user'), c.req.valid('json'))
    return c.json({ data : created }, 201)
})

// detalle //
ticketRoutes.get('/:id', validate('param', ticketIdParamSchema), async (c) => {
    const detail = await getTicketDetail(c.get('user'), c.req.valid('param').id)
    return c.json({ data : detail })
})

// editar //
ticketRoutes.patch(
    '/:id',
    validate('param', ticketIdParamSchema),
    validate('json', updateTicketSchema),
    async (c) => {
        const updated = await updateTicket(c.get('user'), c.req.valid('param').id, c.req.valid('json'))
        return c.json({ data : updated })
    }
)

// asignar (solo agentes) //
ticketRoutes.patch(
    '/:id/assign',
    requireRole('agent'),
    validate('param', ticketIdParamSchema),
    validate('json', assignTicketSchema),
    async (c) => {
        const updated = await assignTicket(c.get('user'), c.req.valid('param').id, c.req.valid('json'))
        return c.json({ data : updated })
    }
)

// tracking de estados //
ticketRoutes.patch(
    '/:id/status',
    requireRole('agent'),
    validate('param', ticketIdParamSchema),
    validate('json', changeTicketStatusSchema),
    async (c) => {
        const { status } = c.req.valid('json')
        const updated = await changeTicketStatus(c.get('user'), c.req.valid('param').id, status)
        return c.json({ data : updated })
    }
)

// comentar ticket
ticketRoutes.post(
    '/:id/comments',
    validate('param', ticketIdParamSchema),
    validate('json', createCommentSchema),
    async (c) => {
        const created = await addComment(c.get('user'), c.req.valid('param').id, c.req.valid('json'))
        return c.json({ data : created }, 201)
    }
)