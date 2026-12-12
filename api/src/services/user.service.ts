import { and, asc, eq, ne } from 'drizzle-orm'
import { db } from '../db'
import { user } from '../db/schema'

// agentes para asignar tickets: todos menos el logueado
export async function listAssignableAgents(actorId : string)
{
    return db.query.user.findMany({
        where : and(eq(user.role , 'agent'), ne(user.id, actorId)),
        columns : { id : true, name : true, email : true },
        orderBy : asc(user.name)
    })
}