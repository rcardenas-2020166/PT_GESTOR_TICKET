import { Hono } from 'hono'
import { requireAuth } from '../middleware/require-auth'
import { requireRole } from '../middleware/require-role'
import { listAssignableAgents } from '../services/user.service'
import type { AppEnv } from '../types'

// ruta usuarios
export const userRoutes = new Hono<AppEnv>()

// agentes a los que se puede asignar un ticket (todos menos el logueado)
userRoutes.get('/assignable-agents', requireAuth, requireRole('agent'), async (c) =>{
    const agents = await listAssignableAgents(c.get('user').id)
    return c.json({ data : agents })
})