import { and, asc, eq, ne } from 'drizzle-orm'
import { db } from '../db'
import { user } from '../db/schema'

// agentes para los tickets
export async function listAgents()
{
    return db.query.user.findMany({
        where : eq(user.role, 'agent'),
        columns : { id : true, name : true, email : true },
        orderBy : asc(user.name)
    })
}

// este get es nuevo y mejorado para los tickets traer todos menos logeado
export async function listAssignableAgents(actorId : string)
{
    return db.query.user.findMany({
        where : and(eq(user.role , 'employee'), ne(user.id, actorId)),
        columns : { id : true, name : true, email : true },
        orderBy : asc(user.name)
    })
}