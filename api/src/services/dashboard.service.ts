import { and, asc, count, desc, eq, isNotNull, isNull, lt, sql } from 'drizzle-orm'
import { db } from '../db'
import { ticket, ticketPriorityEnum, ticketStatusEnum, type TicketPriority, type TicketStatus } from '../db/schema'

const userSummary = { columns : { id : true, name : true, role : true } } as const

// funcion convierte a clave valor elementos de un objeto
function toCounts<Key extends string>(keys : readonly Key[], rows : { key : Key, total : number }[])
{
    const counts = Object.fromEntries(keys.map((key) => [key, 0])) as Record<Key, number>
    for (const row of rows) counts[row.key] = row.total
    return counts
}


// metricas en las querys
export async function getDashboard()
{
    const [byStatusRows, byPriorityRows, [resolution], staleUnassigned, recentTickets] = await Promise.all([
            // total de los tickets por estado
            db.select({
                key : ticket.status, total : count()
            })
            .from(ticket).groupBy(ticket.status),
            // total tickets por prioridad //
            db.select({
                key : ticket.priority, total : count()
            }).from(ticket).groupBy(ticket.priority),
            //promedio en segundos
            db.select({
                averageSeconds : sql<string | null>`avg(extract(epoch from (${ticket.resolvedAt} - ${ticket.createdAt})))`,
            })
            .from(ticket)
            .where(isNotNull(ticket.resolvedAt)),
            // tickets open abiertos hace mas de 48 horas sin que nadie los tome
            db.query.ticket.findMany({
                where : and(
                    eq(ticket.status, 'open'),
                    isNull(ticket.assignedTo),
                    lt(ticket.createdAt, sql`now() - interval '48 hours'`),
                ),
                columns : { id : true, title : true, priority : true, createdAt : true },
                with : { creator : userSummary },
                orderBy : asc(ticket.createdAt),
            }),
            // ultimos 5 tickets
            db.query.ticket.findMany({
                with : { creator : userSummary, assignee : userSummary },
                orderBy : desc(ticket.createdAt),
                limit : 5
            })
        ])
    
    // postgres devuelve el promedio como texto hay que pasarlo a horas
    const averageSeconds = resolution?.averageSeconds === null || resolution?.averageSeconds === undefined
        ? null : Number(resolution.averageSeconds)

    return {
        byStatus : toCounts<TicketStatus>(ticketStatusEnum.enumValues, byStatusRows),
        byPriority : toCounts<TicketPriority>(ticketPriorityEnum.enumValues, byPriorityRows),
        averageResolutionHours : averageSeconds === null ? null : Math.round((averageSeconds / 3600) * 10) / 10,
        staleUnassigned : { count : staleUnassigned.length, tickets : staleUnassigned },
        recentTickets,
    }
}