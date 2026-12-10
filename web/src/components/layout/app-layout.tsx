import { Outlet } from '@tanstack/react-router'
import { useState } from 'react'
import { Footer } from './footer'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'

// Usuario temporal hasta conectar la sesión de Better Auth //
const placeholderUser = { name: 'Usuario Demo', roleLabel: 'Empleado' }

export function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        user={placeholderUser}
      />

      <div className="flex min-h-screen flex-col lg:pl-[260px]">
        <Topbar onOpenSidebar={() => setIsSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  )
}
