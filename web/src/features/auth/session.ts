import { authClient } from '@/lib/auth-client'
import { redirect } from '@tanstack/react-router'

export type SessionUser = typeof authClient.$Infer.Session.user
export type UserRole = SessionUser['role']

export const roleLabels: Record<UserRole, string> = 
{
    employee : 'Empleado',
    agent : 'Agente'
}


// Preguntar al api por la sesión actual
export async function getSessionUser() : Promise<SessionUser | null> {
    try 
    {
        const { data } = await authClient.getSession()
        return data?.user ?? null
    }
    catch 
    {
        return null
    }
}

// despues del login no mostrar
export async function redirectIfAuthenticated()
{
    const user = await getSessionUser()
    if (user){
        throw redirect({ to : '/dashboard'})
    }
}