import { Hono } from 'hono'
import { requireAuth } from '../middleware/require-auth'
import { requireRole } from '../middleware/require-role'
import { listAgents } from '../services/user.service'
import type { AppEnv } from '../types'

// ruta usuarios
export const userRoutes = new Hono<AppEnv>()

// agentes
userRoutes.get('/agents', requireAuth, requireRole('agent'), async (c) => {
    const agents = await listAgents()
    return c.json({ data : agents })
})