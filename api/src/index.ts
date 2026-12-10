import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { HTTPException } from 'hono/http-exception'
import { secureHeaders } from 'hono/secure-headers'
import { cors } from 'hono/cors'
import { env } from './lib/env'
import { AppError } from './lib/error'

const app = new Hono();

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

app.get('/api/health', (c) => c.json({ status : 'ok' }))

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