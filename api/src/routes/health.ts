import { sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { db } from '../db'
import { AppError } from '../lib/error'
import type { AppEnv } from '../types'

// Endpoint de health corroborar up api y base de datos //
export const healthRoutes = new Hono<AppEnv>()

healthRoutes.get('/', async (c) => {
    try
    {
        await db.execute(sql`select 1`)
    }
    catch
    {
        throw new AppError(503, 'DATABASE_UNAVAILABLE', 'La base de datos no responde')
    }
    return c.json({ status: 'ok', database: 'up' })
})