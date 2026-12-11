import { createFileRoute } from '@tanstack/react-router'
import { AppLayout } from '@/components/layout/app-layout'
import { requireAuth } from '@/features/auth/guard'
// Layout sin path envuelve las rutas privadas con sidebar, topbar y footer //
export const Route = createFileRoute('/_app')({
  // protección de rutas hijas //
  // si no se tiene sesión manda al login //
  beforeLoad : requireAuth,
  component : AppLayout
})