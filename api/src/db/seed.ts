import { eq } from 'drizzle-orm'
import { auth } from '../lib/auth'
import { db } from './index'
import { comment, ticket, ticketStatusHistory, user, type TicketStatus } from './schema'
import { seedTickets, seedUsers, type SeedTicket, type SeedUser } from './seed-data'

// PASS De los usuarios de prueba que se crean al ejecutar el api //
const seedPassword = process.env.SEED_PASSWORD
if(!seedPassword || seedPassword.length < 8 )
{
    throw new Error('Define un SEED_PASSWORD de mínimo 8 caracteres')
}

// fecha para tickets para pruebas
const hoursAgo = (hours : number) => new Date(Date.now() - hours * 3_600_000)

// idempotencia por medio del correo y creación de usuarios //
async function ensureUser(seedUser : SeedUser, password : string)
{
    const existing = await db.query.user.findFirst({ where: eq(user.email, seedUser.email) })
    if (existing) {
        console.log(`${seedUser.email} ya existe, se omite`)
        return existing.id
    }

    const { user : created } = await auth.api.signUpEmail({
        body : { name : seedUser.name, email : seedUser.email, password },
    })

    // el rol no se acepta desde el registro: se asigna directo en base de datos //
    await db.update(user).set({ role : seedUser.role }).where(eq(user.id, created.id))
    console.log(`${seedUser.email} creado como ${seedUser.role}`)
    return created.id
}

//crear tickets con el historial y cmentarios 
async function ensureTicket(seedTicket : SeedTicket, userIds : Map<string,string>)
{
    const existing = await db.query.ticket.findFirst({
        where : eq(ticket.title, seedTicket.title)
    })

    if(existing)
    {
        console.log(`• "${seedTicket.title}" ya existe, se omite`)
        return
    }

    const idOf= (email : string) => {
        const id = userIds.get(email)
        if(!id) throw new Error(`El usuario ${email} no está en la seed`)
        
        return id
    }

    const createdBy = idOf(seedTicket.createdBy)
    const assignedTo = seedTicket.assignedTo ? idOf(seedTicket.assignedTo) : null
    const createdAt = hoursAgo(seedTicket.createdHoursAgo)

    // estado final  última transición resolved_at = cuándo pasó a resuelto //
    const lastTransition = seedTicket.transitions.at(-1)
    const resolvedTransition = seedTicket.transitions.find((transition) => transition.to === 'resolved')
    const lastEventHours = Math.min(
        seedTicket.createdHoursAgo,
        ...seedTicket.transitions.map((transition) => transition.hoursAgo),
        ...seedTicket.comments.map((seedComment) => seedComment.hoursAgo),
    )

    // apertura de transaccion guarda el ticket comentarios e historial juntos
    await db.transaction(async (tx) => {
        const [created] = await tx
            .insert(ticket)
            .values({
                title : seedTicket.title,
                description : seedTicket.description,
                category : seedTicket.category,
                priority : seedTicket.priority,
                status : lastTransition?.to ?? 'open',
                createdBy,
                assignedTo,
                createdAt,
                updatedAt : hoursAgo(lastEventHours),
                resolvedAt : resolvedTransition ? hoursAgo(resolvedTransition.hoursAgo) : null,
            })
            .returning()

        const ticketId = created!.id

        // historial creación y luego cada cambio hecho por el agente asignado //
        const history : (typeof ticketStatusHistory.$inferInsert)[] = [
            { ticketId, changedBy : createdBy, fromStatus : null, toStatus : 'open', changedAt : createdAt },
        ]
        let previous : TicketStatus = 'open'
        for (const transition of seedTicket.transitions)
        {
            history.push({
                ticketId,
                changedBy : assignedTo ?? createdBy,
                fromStatus : previous,
                toStatus : transition.to,
                changedAt : hoursAgo(transition.hoursAgo),
            })
            previous = transition.to
        }
        await tx.insert(ticketStatusHistory).values(history)

        if (seedTicket.comments.length > 0)
        {
            await tx.insert(comment).values(
                seedTicket.comments.map((seedComment) => ({
                    ticketId,
                    userId : idOf(seedComment.author),
                    content : seedComment.content,
                    createdAt : hoursAgo(seedComment.hoursAgo),
                }))
            )
        }
    })
}

async function main(password: string) {
    console.log('Creando usuarios demo...')
    const userIds = new Map<string, string>()
    for (const seedUser of seedUsers) 
    {
        userIds.set(seedUser.email, await ensureUser(seedUser, password))
    }
    console.log('Creando tickets demo...')

    for (const seedTicket of seedTickets)
    {
        await ensureTicket(seedTicket, userIds)
    }

    console.log('Seed terminado')
}

try 
{
  await main(seedPassword)
} 
finally 
{
  // cierra la conexión para que el proceso termine //
  await db.$client.end()
}