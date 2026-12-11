import { eq, sql } from 'drizzle-orm'
import { app } from '../src/app'
import { db } from '../src/db'
import { user, type UserRole } from '../src/db/schema'
import { auth } from '../src/lib/auth'

const ORIGIN = process.env.WEB_ORIGIN!
const PASSWORD = 'passtest'

// deja la base vacía antes de cada archivo de tests //
export async function resetDatabase()
{
    await db.execute(sql`truncate table ticket_status_history, comment, ticket, session, account, verification, "user" cascade`)
}

// crea un usuario con su rol e inicia sesión devuelve la cookie para las peticiones //
export async function createUserSession(name : string, email : string, role : UserRole)
{
    await auth.api.signUpEmail({ body : { name, email, password : PASSWORD } })
    await db.update(user).set({ role }).where(eq(user.email, email))

    const response = await app.request('/api/auth/sign-in/email', {
        method : 'POST',
        headers : { 'Content-Type' : 'application/json', Origin : ORIGIN },
        body : JSON.stringify({ email, password : PASSWORD }),
    })
    return response.headers.getSetCookie().map((cookie) => cookie.split(';')[0]).join('; ')
}

// hace una petición al API como un usuario con session //
export async function request(cookie : string, method : string, path : string, body? : unknown)
{
    const response = await app.request(path, {
        method,
        headers : { 'Content-Type' : 'application/json', Origin : ORIGIN, Cookie : cookie },
        body : body === undefined ? undefined : JSON.stringify(body),
    })
    return { status : response.status, body : await response.json() }
}

export const validTicket = {
    title : 'La impresora no imprime',
    description : 'La impresora del piso 2 no responde desde esta mañana',
    category : 'hardware',
    priority : 'high',
}
