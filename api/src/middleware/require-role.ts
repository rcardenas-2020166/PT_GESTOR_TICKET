import { createMiddleware } from 'hono/factory'
import type { UserRole } from '../db/schema'
import { forbidden } from '../lib/error'
import type { AppEnv } from '../types'

// Exigir un rol para el usuario de los definidos //
export const requireRole = (...roles: UserRole[]) =>
  createMiddleware<AppEnv>(async (c, next) => {
    const user = c.get('user')

    if (!roles.includes(user.role as UserRole)) {
      throw forbidden()
    }

    await next()
  })