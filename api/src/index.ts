import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { HTTPException } from 'hono/http-exception'
import { logger } from 'hono/logger'
import { secureHeaders } from 'hono/secure-headers'
import { auth } from './lib/auth'
import { env } from './lib/env'
import { AppError } from './lib/error'
import { requireAuth } from './middleware/require-auth'
import type { AppEnv } from './types'

// routes //
import { healthRoutes } from './routes/health.routes'
import { authRoutes } from './routes/auth.routes'

const app = new Hono<AppEnv>()
// uso de loggers //
app.use(logger())
// uso de cabeceras //
app.use(secureHeaders())
// config de cors //
app.use(
  '/api/*',
  cors({
    origin: env.WEB_ORIGIN,
    credentials : true,
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
)

// Endpoints - rutas //
app.route('/api/health', healthRoutes)
app.route('/api/auth', authRoutes)


// Rutas que necesita el Better Auth //
app.on(['GET', 'POST'],  '/api/auth/*', (c) => auth.handler(c.req.raw))
// Usuario Autenticado segun la session //
app.get('/api/me', requireAuth, (c) => c.json({ user : c.get('user')}))

app.notFound((c) =>
  c.json({ error: { code: 'NOT_FOUND', message: 'Ruta no encontrada' } }, 404),
)

app.onError((err, c) => 
  {
    if (err instanceof AppError) {
      return c.json({ error: { code: err.code, message: err.message } }, err.status)
    }

    if (err instanceof HTTPException) {
      return c.json({ error: { code: 'HTTP_ERROR', message: err.message } }, err.status)
    }

    console.error(err)
    return c.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Error interno del servidor' } },
      500)
})

export default {
  port: env.PORT,
  fetch: app.fetch
}