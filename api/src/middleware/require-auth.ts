import { createMiddleware } from 'hono/factory'
import { auth } from '../lib/auth'
import { unauthorized } from '../lib/error'
import type { AppEnv } from '../types'

// Exige una sesión válida. Si existe, deja el usuario disponible en c.get('user').
export const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
  const result = await auth.api.getSession({ headers: c.req.raw.headers })

  if (!result) {
    throw unauthorized()
  }

  c.set('user', result.user)
  c.set('session', result.session)
  await next()
})