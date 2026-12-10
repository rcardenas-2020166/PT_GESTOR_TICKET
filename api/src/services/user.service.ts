import { asc, eq } from 'drizzle-orm'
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