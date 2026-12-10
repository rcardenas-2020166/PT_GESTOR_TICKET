import { Hono } from 'hono'
import { auth } from '../lib/auth'
import { requireAuth } from '../middleware/require-auth'
import type { AppEnv } from '../types'

// Rutas de autenticación //
export const authRoutes = new Hono<AppEnv>()

// auth me //
authRoutes.get('/me', requireAuth, (c) => c.json({
    user : c.get('user')
}))

// rutas nativas
authRoutes.on(['GET', 'POST'], '/*', (c) => auth.handler(c.req.raw))