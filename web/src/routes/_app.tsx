import { createFileRoute, redirect } from '@tanstack/react-router'
import { AppLayout } from '../components/layout/app-layout'
import { getSession, getSessionUser } from '../lib/session'

// Layout sin path envuelve las rutas privadas con sidebar, topbar y footer //
export const Route = createFileRoute('/_app')({
  // protección de rutas hijas //
  // si no se tiene sesión manda al login //
  beforeLoad : async () => {
    const user = await getSessionUser()
    if(!user)
        throw redirect({to : '/login'})
    // usuario en contexto de enrutador para el flujo
    return { user }
  },
  component : AppLayout
})