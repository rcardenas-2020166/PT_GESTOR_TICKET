import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { env } from '../lib/env'
import * as schema from  './schema'

const client = postgres(env.DATABASE_URL, 
{
    ssl: env.IS_PRODUCTION ? 'require' : false
})
export const db = drizzle({ client, schema })