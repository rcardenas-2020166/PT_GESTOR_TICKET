import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { HTTPException } from 'hono/http-exception'
import { logger } from 'hono/logger'
import { secureHeaders } from 'hono/secure-headers'
import { env } from './lib/env'
import { AppError } from './lib/error'
import type { AppEnv } from './types'

// routes //
import { healthRoutes } from './routes/health.routes'
import { authRoutes } from './routes/auth.routes'
import { ticketRoutes } from './routes/ticket.routes'
import { userRoutes } from './routes/user.routes'
import { dashboardRoutes } from './routes/dashboard.routes'

export const app = new Hono<AppEnv>()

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
app.route('/api/tickets', ticketRoutes)
app.route('/api/users', userRoutes)
app.route('/api/dashboard', dashboardRoutes)

app.notFound((c) =>
  c.json({ error: { code: 'NOT_FOUND', message: 'Ruta no encontrada' } }, 404),
)

app.onError((err, c) => 
  {
    if (err instanceof AppError) {
      return c.json(
        { 
          error: { 
            code: err.code, 
            message: err.message,
            ...(err.details && { details : err.details })
          } 
        }, 
        err.status
      )
    }

    if (err instanceof HTTPException) {
      return c.json({ error: { code: 'HTTP_ERROR', message: err.message } }, err.status)
    }

    console.error(err)
    return c.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Error interno del servidor' } },
      500)
})