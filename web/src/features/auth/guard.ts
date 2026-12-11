import { redirect } from '@tanstack/react-router';
import { getSessionUser, type SessionUser, type UserRole } from './session'

// aqui cree un guard como en angular es el beforeload del router

// inicio de cada rol
export function getHomePath(role : UserRole)
{
    return role === 'agent' ? ('/dashboard' as const) : ('/tickets' as const)
}

// usuarios verificados con su login sino siempre ahi
export async function requireAuth()
{
    const user = await getSessionUser()
    if(!user)
        {
            throw redirect({ to : '/login' })
        }
    return { user }
}

// publicos el login el registro
export async function redirectIfAuthenticated()
{
    const user = await getSessionUser()
    if (user)
        {
            throw redirect({ to: getHomePath(user.role) })
        }
}

// funcion guard filtrado por usuarios
export function requireRole(...roles : UserRole[])
{
    return ({ context }: { context: { user: SessionUser } }) => {
    if (!roles.includes(context.user.role)) {
      throw redirect({ to: getHomePath(context.user.role) })
    }
  }
}