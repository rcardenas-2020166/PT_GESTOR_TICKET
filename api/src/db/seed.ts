import { eq } from 'drizzle-orm'
import { auth } from '../lib/auth'
import { db } from './index'
import { user, type UserRole } from './schema'

// PASS De los usuarios de prueba que se crean al ejecutar el api //
const seedPassword = process.env.SEED_PASSWORD
if(!seedPassword || seedPassword.length < 8 )
{
    throw new Error('Define un SEED_PASSWORD de mínimo 8 caracteres')
}

type SeedUser = { name : string, email : string, role: UserRole }

const seedUsers : SeedUser[] = 
[
    { name: 'Rodrigo Agente', email: 'agente@example.com', role: 'agent' },
    { name: 'Gerardo Empleado', email: 'empleado@example.com', role: 'employee' },
]

// idempotencia por medio del correo y creación de usuarios //
async function ensureUser(seedUser: SeedUser, password: string) 
{
    const existing = await db.query.user.findFirst({ where: eq(user.email, seedUser.email) })
    if (existing) {
        console.log(`• ${seedUser.email} ya existe, se omite`)
        return
    }

    await auth.api.signUpEmail({
        body: { name: seedUser.name, email: seedUser.email, password },
    })

    // el rol no se acepta desde el registro: se asigna directo en base de datos //
    await db.update(user).set({ role: seedUser.role }).where(eq(user.email, seedUser.email))
    console.log(`${seedUser.email} creado como ${seedUser.role}`)
}

async function main(password: string) {
    console.log('Creando usuarios demo...')
    for (const seedUser of seedUsers) 
    {
        await ensureUser(seedUser, password)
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