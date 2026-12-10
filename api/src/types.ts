import type { auth } from './lib/auth'

// Informar a hono los datos que se guardan

export type AuthUser = typeof auth.$Infer.Session.user
export type AuthSession = typeof auth.$Infer.Session.session

// export de variables disponibles //
export type AppEnv = 
{
    Variables : 
    {
        user : AuthUser,
        session : AuthSession
    }
}