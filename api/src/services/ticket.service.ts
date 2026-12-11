import { and, asc, desc, eq, count, ilike, or, type SQL } from 'drizzle-orm'
import { db } from '../db'
import { ticket, ticketStatusHistory, user, type TicketStatus } from '../db/schema'
import { assertValidTransition } from '../domain/ticket-status'
import { AppError, conflict, forbidden, notFound } from '../lib/error'
import type { AuthUser } from '../types'
import type { AssignTicketInput, CreateTicketInput, ListTicketQuery, UpdateTicketInput } from '../validators/ticket.validator'

// Datos delUsuario dentro de un ticket //
const userSummary = {
    columns : 
    {
        id : true,
        name : true,
        role : true
    }
} as const

const isAgent = (actor : AuthUser ) => actor.role === 'agent'

// Escapa % y _ para que la búsqueda los trate como texto y no como comodines //
const escapeLike = (value : string) => value.replaceAll(/[\\%_]/g, String.raw`\$&`)

// reglas de este metodo
// el empleado solo ve los que el creo apertura
export async function findAccessibleTicket(actor : AuthUser, ticketId : string)
{
    const found = await db.query.ticket.findFirst(
        {
            where : eq(ticket.id , ticketId)
        }
    )

    if(!found || (!isAgent(actor) && found.createdBy !== actor.id))
    {
        throw notFound('El ticket no existe')
    }
    return found
}

// creacion del ticket 
export async function createTicket(actor : AuthUser, input : CreateTicketInput)
{
    // se decide usar un guardado atomico con transacciones
    // guarda ticket y guarda log
    return db.transaction(async (tx) => {
        const [created] = await tx
        .insert(ticket)
        .values({ ...input, createdBy : actor.id })
        .returning()

        await tx.insert(ticketStatusHistory).values({
            ticketId : created!.id,
            changedBy : actor.id,
            fromStatus : null,
            toStatus : 'open'
        })

        return created!
    })
}

// listado con filtros segun rol
export async function listTickets(actor : AuthUser, query : ListTicketQuery)
{
    const conditions : SQL[] = []

    // empleado solo tickets y agentes todos
    if (!isAgent(actor)) conditions.push(eq(ticket.createdBy, actor.id))
    if (query.status) conditions.push(eq(ticket.status, query.status))
    if (query.priority) conditions.push(eq(ticket.priority, query.priority))
    if (query.category) conditions.push(eq(ticket.category, query.category))
        // busqueda por texto
    if (query.search)
    {
        const term = `%${escapeLike(query.search)}%`
        conditions.push(or(ilike(ticket.title, term), ilike(ticket.description, term))!)
    }

    // cambios para paginacion
    const where = and(...conditions)

    const [ items, [totals]] = await Promise.all([
        db.query.ticket.findMany({
            where,
            with : { creator : userSummary, assignee : userSummary },
            // desempate id estable entre paginas
            orderBy : [desc(ticket.createdAt), desc(ticket.id)],
            limit : query.pageSize,
            offset : (query.page -1) * query.pageSize
        }),
        db.select({ total : count() }).from(ticket).where(where)
    ])

    const total = totals?.total ?? 0

    return {
        data : items,
        pagination : {
            page : query.page,
            pageSize : query.pageSize,
            total,
            totalPages : Math.ceil(total/query.pageSize)
        }
    }
}


// Detalle  comentarios e historial //
export async function getTicketDetail(actor : AuthUser, ticketId : string)
{
    await findAccessibleTicket(actor, ticketId)
    const detail = await db.query.ticket.findFirst({
        where : eq(ticket.id, ticketId),
        with : {
            creator : userSummary,
            assignee : userSummary,
            comments : {
                with : { author : userSummary },
                orderBy : (comment) => asc(comment.createdAt)
            },
            statusHistory : {
                with : { changedByUser : userSummary },
                orderBy : (history) => asc(history.changedAt)
            }
        }
    })

    return detail!
}


// edición //
export async function updateTicket(actor : AuthUser, ticketId : string, input : UpdateTicketInput)
{
    const current = await findAccessibleTicket(actor, ticketId)

    if(current.status === 'closed')
    {
        throw conflict('Un ticket con estado cerrado no se puede editar')
    }

    if(!isAgent(actor) && current.status !== 'open')
    {
        throw forbidden('Solo puedes editar tus tickets mientras estan ABIERTOS')
    }

    const [updated] = await db
        .update(ticket)
        .set(input)
        .where(eq(ticket.id, ticketId))
        .returning()

    return updated!
}


// asignar a un agente
export async function assignTicket(actor : AuthUser, ticketId : string, input : AssignTicketInput)
{
    const current = await findAccessibleTicket(actor, ticketId)
    
    if(current.status === 'resolved' || current.status === 'closed')
    {
        throw conflict('No se puede asignar un ticket resuelto o cerrado')
    }
    
    const assigneeId = input.assigneeId ?? actor.id
    const assignee = await db.query.user.findFirst({
        where : eq(user.id, assigneeId),
        columns : { id : true , role : true}
    })

    if(assignee?.role !== 'agent')
    {
        throw new AppError(422, 'INVALID_ASSIGNEE', 'Solo se puede asignar ticket a los agentes')
    }
    const [updated] = await db
        .update(ticket)
        .set({ assignedTo : assignee.id })
        .where(eq(ticket.id, ticketId))
        .returning()

    return updated!
}


// Tracking de estado solo el usuario asignado al ticket puede ir moviendo los estados //
export async function changeTicketStatus(actor : AuthUser, ticketId : string, nextStatus : TicketStatus)
{
    const current = await findAccessibleTicket(actor, ticketId)

    if(!current.assignedTo)
    {
        throw conflict('Asigna el ticket para poder ir cambiando su estado')
    }
    if(current.assignedTo !== actor.id)
    {
        throw forbidden('Solo el agente asignado puede dar el siguimiento al ticket')
    }

    assertValidTransition(current.status, nextStatus)

    // De nuevo se hace una transacción para el update y para el logger //
    return db.transaction(async (tx) => 
    {
        // where con estado actual funciona como idempotencia de pisar estados
        const [updated] = await tx
            .update(ticket)
            .set({
                status : nextStatus,
                ...(nextStatus === 'resolved' && { resolvedAt : new Date() })
            })
            .where(
                and(
                    eq(ticket.id, ticketId),
                    eq(ticket.status, current.status)
            ))
            .returning()

        if(!updated)
        {
            throw conflict('El ticket cambió repentinamente y falló')
        }

        // registro de historial
        await tx.insert(ticketStatusHistory).values({
            ticketId,
            changedBy : actor.id,
            fromStatus : current.status,
            toStatus : nextStatus
        })

        return updated
    })

}