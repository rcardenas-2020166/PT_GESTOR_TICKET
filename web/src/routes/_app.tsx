import { createFileRoute } from '@tanstack/react-router'
import { AppLayout } from '../components/layout/app-layout'


// Layout sin path envuelve las rutas privadas con sidebar, topbar y footer //
export const Route = createFileRoute('/_app')({
  component: AppLayout,
})