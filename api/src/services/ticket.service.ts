import { and, asc, count, desc, eq, ilike, or, type SQL } from 'drizzle-orm'
import { db } from '../db'
import { ticket, ticketStatusHistory, user } from '../db/schema'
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
async function findAccessibleTicket(actor : AuthUser, ticketId : string)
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

    return db.query.ticket.findMany({
        where : and(...conditions),
        with : { creator : userSummary, assignee : userSummary },
        orderBy : desc(ticket.createdAt)
    })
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